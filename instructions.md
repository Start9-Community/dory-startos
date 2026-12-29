# Dory

## Documentation

- [Dory documentation](https://www.getdory.dev/docs) — connecting databases, the SQL workspace, reports and agent workspaces.

## What you get on StartOS

A **Web Interface** for browsing databases and running SQL, protected by two sign-ins: an access password for the whole site, and a personal Dory account for each person.

## Getting set up

1. Run **Set Access Password** and save the username and password it shows.
2. Run **Set Primary URL** and choose the address you will normally use.
3. Start Dory and open the **Web Interface**. Enter the access username and password when the browser asks.
   Always use an `https://` address. Parts of Dory do not load over `http://`.
4. Choose **Sign up** and create your Dory account. No verification email is sent. If Dory then shows only your team's name, click **Switch team**.
5. Under **Data Sources**, click **Add data source** and enter your database's details. Test it, save it, then open it to run your first query. To try Dory without a database, open the built-in **Hacker News Demo**.

## Using Dory

### Connecting to a database

Dory connects from your server, so use an address your server can reach.

- **A database elsewhere:** enter its hostname or IP address and port. For a computer at home, that is its address on your network, not `localhost`.
- **A database on this server:** the service must offer its database as an interface. Use the address and port shown on that interface. Most services keep their internal database private, and Dory cannot reach those.
- **Files from your computer:** choose **CSV**, **TSV**, **Excel**, **JSON** or **Parquet**, then **Upload file**. Select several files, of any of these formats, to query them together as one data source. Keep the original files: Dory stores the imported tables, not the files themselves. Imported data is read-only in SQL. To change it, use **Upload new version** on its card, or for several files uploaded together, create a new data source.
- **A new SQLite database:** use Dory's default folder, or one inside `/app/localdata`. A file saved anywhere else is lost when Dory restarts and is not backed up.
- **A new DuckDB database:** Dory refuses the location it suggests, and the error names the folder to use, ending in `/databases`. Copy that folder into **Location** and try again.

Use a read-only database account unless you mean to change data.

If you publish Dory through a tunnel to keep your home IP private, send its outbound traffic through that tunnel too. Otherwise the databases you connect to, and GitHub when you open App Center, see your home IP. If you use a tunnel for another reason, nothing needs to change.

### Who can get in

- **Sign-up is always open.** Dory has no way to close it, so anyone with the access password can create an account.
- **Accounts are not private from each other.** Any account holder can read the data Dory stores, including other people's saved connections. Share the access password only with people you would trust with every database you connect.
- **Other services on this server can reach Dory without the access password,** and could create an account too. Install Dory only alongside services you trust.

### App Center

App Center installs third-party apps that run code inside Dory, where they can reach its data. Any account holder can install one, for everyone. Opening App Center contacts GitHub to fetch the list of apps.

### AI features

Dory's AI features need a provider that this package does not set up, so they do not work here. Browsing, SQL, charts and exports do not depend on them.

### Actions

- **Set Access Password** replaces the access password for everyone. Dory accounts keep their own passwords.
- **Set Primary URL** changes Dory's main address. You can sign in at its other `https://` addresses too, but the App Center and links Dory creates work only with the main one. Dory restarts.
- **Configure Email** lets Dory send password reset links and team invitations. Without it, a forgotten Dory account password cannot be reset until you set up email.
