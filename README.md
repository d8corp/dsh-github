Connect the DSH agent to GitHub with a **GitHub App** instead of a personal access token or an interactive `gh auth login`.

Create the App once, enter its App ID, installation ID and private key in **Settings → GitHub**, and click **Connect**. The plugin signs `gh` in with a short-lived installation token, configures git's credential helper, and exports the token to the agent's environment. The private key is encrypted at rest with a passphrase that is never stored.

- Installation tokens last about an hour and are limited to the repositories and permissions you granted to the App.
- Access is revoked by uninstalling or suspending the App, or by deleting its private key in GitHub.
- No browser OAuth flow is needed inside DSH: the agent authenticates itself.

<details>
<summary>Full guide: setup, everyday use, security, files, uninstall and troubleshooting</summary>
<h2>How it works</h2>
<pre><code>DSH Settings → GitHub                Plugin host                         GitHub
─────────────────────                ───────────                         ──────
App ID + Installation ID  ─────────▶  sign a JWT with the App key  ───▶  POST /app/installations/{id}/access_tokens
Passphrase + private key  ─────────▶  encrypt key at rest                       │
                                                                          ◀──────┘  installation token (~1 h)
                                     gh auth login --with-token
                                     gh auth setup-git
                                     GH_TOKEN / GITHUB_TOKEN → agent env</code></pre>
<p>The decrypted key exists only for the duration of a Connect call. The installation token is stored by <code>gh</code> in its own credential store and exported to the agent's environment; it is never sent back to the browser.</p>
<h2>What the settings section looks like</h2>
<pre><code>Settings → GitHub
CLI status        [ Ready ]                                  GitHub 2.62.0
                                                             Git 2.43.0
App ID            [ 123456                                  ]
Installation ID   [ 12345678                                ]
Git user name     [ Your Name                               ]
Git user email    [ you@example.com                         ]
Key passphrase    [ ••••••••                                ]
Private key (.pem)[ Choose file ]  Key uploaded and encrypted (app.pem)
Connection        [ Connected ]  59:42                       [ Disconnect ]</code></pre>
<p><strong>Badges:</strong></p>
<ul>
<li><strong>CLI status</strong>: <code>Install required</code> when <code>gh</code> or <code>git</code> is missing, <code>Ready</code> otherwise. The button installs both when needed.</li>
<li><strong>Connection</strong>: <code>Pending setup</code> before a key is uploaded, <code>Disconnected</code> when a key exists but the login is not active, <code>Connected</code> when <code>gh</code> has a working account.</li>
<li>The <code>59:42</code> next to the connection is the remaining lifetime of the installation token. It turns yellow under five minutes and red at zero.</li>
</ul>
<h2>Setup</h2>
<h3>1. Create a GitHub App</h3>
<p>Open <strong>GitHub → Settings → Developer settings → GitHub Apps → New GitHub App</strong> (for an organization: <strong>Organization settings → Developer settings → GitHub Apps</strong>). GitHub's direct link is <a href="https://github.com/settings/apps/new">https://github.com/settings/apps/new</a>.</p>
<ul>
<li><strong>Webhook</strong>: uncheck <em>Active</em> — the plugin does not receive webhooks.</li>
<li><strong>Repository permissions</strong>: set <strong>Contents: Read and write</strong> if the agent should clone and push. <strong>Metadata: Read-only</strong> is granted automatically. Add <em>Issues</em>, <em>Pull requests</em>, <em>Actions</em> and other permissions only if the agent should use the matching <code>gh</code> commands; the App cannot do more than you grant here.</li>
<li><strong>Where can this GitHub App be installed</strong>: choose the narrowest option that fits your case.</li>
<li>Click <strong>Create GitHub App</strong>.</li>
</ul>
<h3>2. Find the App ID</h3>
<p>The App's settings page shows <strong>App ID</strong> near the top. It is a number such as <code>123456</code>. Do not use the <em>Client ID</em> — it is a different value.</p>
<h3>3. Install the App and get the Installation ID</h3>
<ul>
<li>On the App page click <strong>Install App</strong> and choose the account or organization, then the repositories it may access.</li>
<li>After installing, the browser lands on <code>https://github.com/settings/installations/&lt;installation-id&gt;</code> (for an organization: <code>https://github.com/organizations/&lt;org&gt;/settings/installations/&lt;installation-id&gt;</code>). The number at the end is the <strong>Installation ID</strong>, for example <code>12345678</code>.</li>
<li>You can return to this page later via <strong>Settings → Applications → Configure</strong>.</li>
</ul>
<h3>4. Generate the private key</h3>
<p>On the App settings page open <strong>Private keys</strong> and click <strong>Generate a private key</strong>. A file named like <code>your-app.2026-01-02.private-key.pem</code> is downloaded. GitHub does not let you download that key again, so keep it somewhere safe; if it is lost, generate a new one. Deleting the key in GitHub immediately stops tokens issued with it.</p>
<h3>5. Fill in the plugin</h3>
<p>Open <strong>Settings → GitHub</strong> in DSH and fill in the fields:</p>
<table>
<thead>
<tr><th>Field</th><th>What to enter</th><th>Where it comes from</th></tr>
</thead>
<tbody>
<tr><td><strong>App ID</strong></td><td>The numeric App ID</td><td>App settings page, <em>App ID</em></td></tr>
<tr><td><strong>Installation ID</strong></td><td>The numeric installation ID</td><td>URL of the installation page, <code>/installations/&lt;id&gt;</code></td></tr>
<tr><td><strong>Git user name</strong></td><td>Author name for commits</td><td>Your choice; written to <code>git config --global user.name</code></td></tr>
<tr><td><strong>Git user email</strong></td><td>Author email for commits</td><td>Your choice; written to <code>git config --global user.email</code></td></tr>
<tr><td><strong>Key passphrase</strong></td><td>Any passphrase of 8+ characters</td><td>Invented by you. It encrypts the key at rest and is <strong>not stored</strong></td></tr>
<tr><td><strong>Private key (.pem)</strong></td><td>The file from step 4</td><td>GitHub App → <em>Private keys</em></td></tr>
</tbody>
</table>
<p>Text fields are saved automatically a moment after you stop typing, and only the field you changed is written. Git identity is applied to the global git config only when it actually changes; clearing a field removes that global setting.</p>
<p>Then:</p>
<ol>
<li>If <strong>CLI status</strong> says <code>Install required</code>, click <strong>Install missing components</strong>. On Linux the package manager usually needs root; if the host lacks those privileges the manager's error is shown and you can install <code>gh</code>/<code>git</code> manually. On Debian/Ubuntu <code>gh</code> is not in the default repositories and the plugin shows a link to GitHub's installation instructions.</li>
<li>Enter the passphrase and upload the <code>.pem</code> file. The key is encrypted and written to disk; the original file is not needed afterwards.</li>
<li>Click <strong>Connect</strong>.</li>
</ol>
<h3>What happens on Connect</h3>
<ol>
<li>The plugin decrypts the key with your passphrase and signs a short-lived JWT as the GitHub App.</li>
<li>It asks GitHub for an installation access token.</li>
<li>It runs <code>gh auth login --with-token</code> and <code>gh auth setup-git</code>, so both <code>gh</code> and <code>git</code> can use the token.</li>
<li>It exports <code>GH_TOKEN</code> and <code>GITHUB_TOKEN</code> into the plugin host's environment, which the agent's child processes inherit.</li>
<li>It reads the token expiry from GitHub and starts the countdown.</li>
</ol>
<p>If any step after the login fails, the plugin logs <code>gh</code> out again instead of leaving a half-connected state. A wrong passphrase or a corrupted key file is reported without touching the stored key.</p>
<h2>Everyday use</h2>
<ul>
<li><strong>The token expires after about one hour.</strong> GitHub App installation tokens are not refreshable, so when the countdown reaches zero the connection becomes unavailable and you click <strong>Connect</strong> again with the passphrase.</li>
<li><strong>Disconnect</strong> runs <code>gh auth logout --hostname github.com</code>, removes <code>GH_TOKEN</code>/<code>GITHUB_TOKEN</code> from the host environment, and clears the recorded lifetime. Note that this logs out the active <code>github.com</code> account in gh's shared credential store, which may be a personal account if you changed accounts outside DSH.</li>
<li><strong>The passphrase is required for upload and for every Connect.</strong> It is not stored, not sent anywhere except the plugin's own host, and cannot be recovered. If it is lost, upload the key again with a new passphrase.</li>
<li><strong><code>gh</code> and <code>git</code> are shared tools.</strong> The plugin drives their global settings (<code>gh</code> credential store, <code>git config --global</code>), so changes are visible outside DSH. Disconnecting or uninstalling does not remove the git identity.</li>
</ul>
<h2>Security</h2>
<ul>
<li>The private key is encrypted at rest with scrypt + AES-256-GCM (unique salt and IV, authenticated payload) in a <code>0600</code> file under <code>$DSH_HOME/dsh-github-app/</code>.</li>
<li>The passphrase is never persisted and never returned to the browser. The decrypted key exists in memory only during a Connect call.</li>
<li>Every request to the plugin API is checked by the DSH connection service: a live browser session or API credential is required even for loopback requests, so a spoofed <code>Host</code> header cannot bypass it. Only a profile without the connection service (headless) falls back to accepting loopback requests directly.</li>
<li>The installation token is never exposed to the browser. It is written to <code>gh</code>'s credential store and exported to the host environment for the agent; any process started by the agent can read it for as long as it is valid.</li>
<li>Revoke access at any time by uninstalling the App, deleting its private key in GitHub, or clicking <strong>Disconnect</strong> in DSH.</li>
</ul>
<h2>Files</h2>
<p>The plugin keeps its data in <code>$DSH_HOME/dsh-github-app/</code> (<code>$DSH_HOME</code> defaults to <code>~/.dsh</code>):</p>
<table>
<thead>
<tr><th>File</th><th>Contents</th></tr>
</thead>
<tbody>
<tr><td><code>github.json</code></td><td>App ID, installation ID, git identity, key file name, token timestamps (mode <code>0600</code>)</td></tr>
<tr><td><code>github-app.pem.enc</code></td><td>The encrypted GitHub App private key (mode <code>0600</code>)</td></tr>
</tbody>
</table>
<h2>Uninstall</h2>
<p>Removing the bundle deletes the plugin-owned <code>$DSH_HOME/dsh-github-app/</code> directory — settings and the encrypted key — about 15 seconds after the profile stops listing the package in <code>dependencies</code> and <code>dsh.profile.bundles</code>. DSH has no uninstall hook, so the running host watches its own profile and performs the cleanup; disabling the plugin, an HMR reload, or a host restart keeps the data because the profile still declares the package.</p>
<ul>
<li>Removing the package while no DSH host is running (<code>dsh plugin remove</code> from a shell) leaves the watcher without a process to run in; delete <code>$DSH_HOME/dsh-github-app/</code> manually.</li>
<li>A DSH update is a removal followed by an installation, so the cleanup also runs on update. Reinstall within the 15-second window, or back up the directory first, to keep the current settings.</li>
<li>Uninstalling does <strong>not</strong> log <code>gh</code> out. Click <strong>Disconnect</strong> first if you want to drop the token immediately.</li>
<li>The <code>gh</code> token store and the git identity are shared user settings and are left untouched.</li>
</ul>
<h2>Troubleshooting</h2>
<table>
<thead>
<tr><th>Symptom</th><th>Likely cause</th></tr>
</thead>
<tbody>
<tr><td><code>Install required</code> does not go away</td><td><code>gh</code>/<code>git</code> are not on <code>PATH</code> for the DSH host; install them manually and restart the host.</td></tr>
<tr><td><code>Cannot decrypt private key</code></td><td>Wrong passphrase, or the key file was replaced/corrupted. Upload the <code>.pem</code> again.</td></tr>
<tr><td><code>GitHub API 401</code></td><td>The App ID and the private key belong to different Apps, or the key was deleted in GitHub.</td></tr>
<tr><td><code>GitHub API 404</code></td><td>Wrong installation ID, or the App is not installed on that account/repository.</td></tr>
<tr><td><code>GitHub API 403</code> / <code>gh</code> commands fail with 403</td><td>The App lacks the permission for that operation (for example <em>Contents: Read and write</em> for pushing).</td></tr>
<tr><td>Connected, but pushes fail</td><td><code>gh auth setup-git</code> did not configure the credential helper; run Connect again and check <code>git config --global --get credential.https://github.com.helper</code>.</td></tr>
</tbody>
</table>
</details>
