# Database Connection Tutorial

This guide will walk you through connecting to the PostgreSQL database, and initializing it for use.

## Step 1: Install and Start PostgreSQL

### Install PostgreSQL

#### MacOS using homebrew

If you don’t already have PostgreSQL installed, you can install version 16 using Homebrew:

```bash
brew install postgresql@16
```

After installing PostgreSQL, initialize the database cluster:

```bash
initdb /usr/local/var/postgresql@16
```

Start the PostgreSQL service:

```bash
brew services start postgresql@16
```

Verify PostgreSQL is Running:

```bash
pg_ctl -D /usr/local/var/postgresql@16 status
```

---

*For Apple Silicon (M1/M2/M3) Macs, the directory path is usually `/opt/homebrew/var/postgresql@16` instead of `/usr/local/var/postgresql@16`.*

---

#### Linux

Update your package list and install PostgreSQL 16 and the client tools:

```bash
sudo apt update
sudo apt install -y postgresql-16 postgresql-client-16
```

After installation, enable and start the PostgreSQL service:

```bash
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

Check that PostgreSQL is running:

```bash
sudo systemctl status postgresql
```

Switch to the PostgreSQL user and open the psql shell:

```bash
sudo -i -u postgres
psql
```

You should now see the PostgreSQL prompt:

```bash
postgres=#
```

Exit with:

```bash
\q
exit
```

---
*On most Linux distributions, PostgreSQL starts automatically after installation.*

---

#### Windows

1. Download the official installer from the PostgreSQL website:
<https://www.postgresql.org/download/windows/>
2. Run the installer and follow the setup wizard.
During installation, you will be asked to:
    - Choose an installation directory (default is fine)
    - Set a password for the default postgres user (remember this!)
    - Choose a port (default is 5432)
    - Select locale (default is fine)
3. When the installation finishes, PostgreSQL will start automatically as a Windows service.
4. To verify that it’s running, open pgAdmin 4 (installed with PostgreSQL)
or open Command Prompt (cmd) and run:

   ```bash
   psql -U postgres
   ```

5. Enter the password you set during installation to connect.

You should now see:

```bash
postgres=#
```

Exit the PostgreSQL prompt with:

```bash
\q
```

---
*You can also start or stop PostgreSQL manually using the Services app in Windows or with:*

```bash
net start postgresql-x64-16
net stop postgresql-x64-16
```

---

## Step 2: Connect to PostgreSQL

1. Open the PostgreSQL terminal:

   ```bash
   psql postgres
   ```

2. Create a new database for the project:

   ```sql
   CREATE DATABASE movie_db;
   ```

3. Exit the PostgreSQL terminal:

   ```sql
   \q
   ```

---

## Step 3: Initialize the Database with Prisma

1. Navigate to the `backend` directory:

   ```bash
   cd backend
   ```

2. Generate the Prisma Client:

   ```bash
   npx prisma generate
   ```

3. Run database migrations to create tables:

   ```bash
   npx prisma migrate dev --name init
   ```

4. (Optional) Seed the database with test data:

   ```bash
   npx prisma db seed
   ```

**If migrations fail:**

- Reset the database and reapply migrations:

   ```bash
   npx prisma migrate reset
   npx prisma generate
     ```

---

## Troubleshooting

### PostgreSQL Connection Issues

- Ensure PostgreSQL is running:

  ```bash
  brew services start postgresql@16
  ```

- Verify the database exists:

  ```bash
  psql postgres
  ```

### Prisma Issues

- If you encounter issues with migrations, reset the database:

  ```bash
  npx prisma migrate reset
  ```

---

*If you started following the **Project Setup Guide** and would like to continue the remaining steps, head back to the [Setup Guide](setup.md).*
