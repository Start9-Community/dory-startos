## Documentation

- [Dory self-hosting guide](https://www.getdory.dev/docs/deploy/self-hosting) covers application settings and data storage.
- [Dory SQL client guide](https://github.com/dorylab/dory#-sql-client) shows how to browse schemas, run queries and visualize results.

## Open your workspace

1. Complete **Set Access Password** in StartOS. Save the password in a password manager. The browser will ask for it along with the username `dory`.
2. Use **Set Primary URL** to choose the HTTPS address you will normally use. Changing this address restarts Dory, so save open work first.
3. Choose **Open UI**, enter the browser credentials and create your personal Dory account. There is no verification email. Share the browser password only with people you trust to create accounts and connect to databases from your server.
4. Add a connection using a database address reachable from the server. Use a read-only database account for exploration. Open a SQL tab and run `SELECT 1` to check connectivity.

## Recover access and data

If you lose the browser password, run **Set Access Password** again. Everyone using the shared browser password will need the new value. Personal Dory passwords stay the same.

If sign-in fails after an address change, select the new primary URL and reopen Dory from **Open UI**. Keep access on a trusted network. Other services on this server can reach the application directly.

Use StartOS to back up Dory before updates and restore the whole service together. The backup includes the key needed to decrypt saved connections. Back up every external database separately.
