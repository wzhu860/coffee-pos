# Desktop Packaging

The desktop build packages the React frontend, Spring Boot backend, and a local Java runtime into a Windows desktop app.

The app uses the Spring `desktop` profile:

- Port: `18080`
- Database: H2 file database in the user's app data directory
- Frontend: served by the Spring Boot jar as static files

The receipt printer still needs a Windows printer driver installed.

## Build

Run from the repository root:

```powershell
.\scripts\build-desktop.ps1
```

Then create the Windows installer:

```powershell
cd desktop
npm install
npm run dist
```

Output is written to:

```text
desktop/dist/
```
