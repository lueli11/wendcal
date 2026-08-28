# 🗓️ WendCal — Minimalistischer Wochenend-Kalender

**WendCal** ist eine moderne, minimalistische Web-Applikation zur schnellen und übersichtlichen Erfassung deiner Wochenend-Verfügbarkeiten (Samstag & Sonntag). Entwickelt für Desktop und Smartphone (Mobile Web / PWA-fähig), mit persistentem PostgreSQL-Datenbank-Speicher und fertigem `docker-compose.yml` für das 1-Klick-Hosting in **Dokploy**.

![WendCal Banner](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/calendar.svg)

---

## ✨ Features & Highlights

- ⚡ **Wochenend-Fokus (Samstag & Sonntag)**:
  - 🟢 **Zeit / Frei** (`available`)
  - 🟡 **Vielleicht / Unter Vorbehalt** (`maybe`)
  - 🔴 **Keine Zeit / Verplant** (`busy`)
  - ⚪ **Offen / Nicht gesetzt** (`none`)
- 🚀 **1-Klick Schnellaktionen**:
  - *„Beide Tage frei“* / *„Beide verplant“* / *„Zurücksetzen“*
- 📝 **Notiz-Funktion pro Tag**:
  - Notizen wie *„Abends ab 18:00 Uhr“*, *„Geburtstag“*, *„Wandern“* inkl. Schnellvorschlag-Chips.
- 📱 **3 Ansichten für Desktop & Smartphone**:
  - **Wochenend-Feed**: Chronologische Kartenansicht aller anstehenden Wochenenden mit Direkt-Tasten.
  - **Monatskalender**: Klassisches Monatsraster mit speziellem Fokus & Status-Badges auf Samstagen und Sonntagen.
  - **Jahresübersicht**: 12-Monats-Heatmap zur schnellen Langzeit- und Urlaubsplanung.
- 👥 **Multi-Profil / Personen-Modus**:
  - Erstelle mehrere Profile (z.B. *„Mein Kalender“*, *„Partner/in“*, *„Freundeskreis“*) und wechsle nahtlos zwischen ihnen.
- 📲 **Teilen & Kalender-Synchronisation**:
  - 💬 **WhatsApp / Signal Generator**: Ein Klick zum Kopieren einer formatierten Textübersicht mit Emojis für Chat-Gruppen oder direkter Versand via WhatsApp Web/App.
  - 📅 **iCal (.ics) Kalenderfeed**: Download oder Live-Abo-Link für Apple Calendar, Google Calendar & Outlook.
- 🌗 **Dark Mode & Light Mode**: Automatische Erkennung deiner Systemeinstellung + manueller Umschalter mit Speicherung.
- 💾 **Persistente PostgreSQL Datenbank**: Kein Datenverlust bei Container-Neustarts dank Docker Named Volumes.

---

## 🚀 Hosting in Dokploy (Empfohlen)

Dokploy unterstützt Docker Compose Stacks nativ. Da die Datenbank (`db`) und die Web-App (`app`) zusammen in einer `docker-compose.yml` definiert sind, musst du in Dokploy nur ein einzelnes Compose-Projekt anlegen!

### Schritt-für-Schritt Anleitung:

1. **Dokploy Dashboard öffnen**:
   - Gehe zu deinem Dokploy Projekt / Environment.
   - Klicke auf **Create Service** ➔ wähle **Compose**.

2. **Quelle auswählen**:
   - **Option A (Git Repository - Empfohlen)**:
     - Wähle dein Git Repository (`wendcal`) und den Branch (z.B. `main`).
     - Dokploy erkennt die `docker-compose.yml` und das `Dockerfile` automatisch.
   - **Option B (Raw Compose)**:
     - Kopiere den Inhalt der [`docker-compose.yml`](docker-compose.yml) direkt in das Dokploy Compose Textfeld.

3. **Umgebungsvariablen (Optional)**:
   - Unter **Environment** kannst du bei Bedarf ein eigenes Datenbankpasswort vergeben:
     ```env
     POSTGRES_USER=wendcal
     POSTGRES_PASSWORD=dein_sicheres_passwort_hier
     POSTGRES_DB=wendcal
     ```

4. **Domain & Routing in Dokploy einrichten**:
   - Gehe im Compose Service auf den Tab **Domains**.
   - Klicke auf **Generate Domain** oder trage deine eigene Subdomain ein (z.B. `kalender.deinedomain.de`).
   - Wähle als Ziel-Service: `web`
   - Ziel-Port: `3000`
   - Aktiviere **HTTPS / SSL (Let's Encrypt)** mit einem Klick.

5. **Deployen**:
   - Klicke auf **Deploy**. Dokploy startet die PostgreSQL-Datenbank und die WendCal-Applikation.
   - Sobald die Ampel grün ist, ist deine Kalender-Webseite unter deiner Domain erreichbar!

---

## 🐳 Lokaler Start mit Docker Compose

Falls du WendCal lokal mit Docker testen möchtest:

```bash
# 1. Repository klonen
git clone https://github.com/jonas/wendcal.git
cd wendcal

# 2. Container starten (Postgres DB + App)
docker compose up -d --build

# 3. Im Browser aufrufen
# http://localhost:3000
```

Container stoppen:
```bash
docker compose down
```

---

## 💻 Lokale Entwicklung (Ohne Docker)

WendCal verfügt über einen automatischen lokalen Fallback-Speicher (`local-data.json`), sodass du die App auch ohne laufende PostgreSQL-Instanz sofort entwickeln und testen kannst.

```bash
# Abhängigkeiten für Client und Server installieren
npm run install:all

# Terminal 1: Backend starten (Port 3001)
npm run dev:server

# Terminal 2: Frontend starten (Port 5173 mit Hot-Reload & Proxy)
npm run dev:client
```

Öffne anschließend [http://localhost:5173](http://localhost:5173) im Browser.

---

## 🏗️ Projekt-Struktur

```
wendcal/
├── docker-compose.yml      # Dokploy / Docker Stack Konfiguration
├── Dockerfile              # Multi-Stage Build (Vite + Node.js Runner)
├── .env.example            # Umgebungsvariablen Template
├── package.json            # Root Scripts
│
├── server/                 # Backend (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── db/             # PostgreSQL Anbindung, Schema & Local Fallback
│   │   ├── routes/         # REST Endpunkte (/profiles, /availabilities, /ical, /health)
│   │   └── index.ts        # Server Entry Point & Static File Serving
│   └── package.json
│
└── client/                 # Frontend (React 19 + Vite + Tailwind CSS + Lucide)
    ├── src/
    │   ├── components/     # UI Komponenten (Feed, Monatsraster, Jahr, Modals)
    │   ├── hooks/          # React State & API Integration
    │   ├── types/          # TypeScript Typdefinitionen
    │   ├── utils/          # Kalender-Hilfsfunktionen & WhatsApp-Generator (Deutsch)
    │   ├── App.tsx         # Hauptkomponente
    │   └── index.css       # Tailwind CSS & Themes
    └── package.json
```

---

## 🔒 Datensicherheit & Backups

Alle Einträge und Profile werden im Docker Volume `wendcal_db_data` gespeichert.
Um ein Backup deiner Datenbank zu erstellen:

```bash
docker exec -t wendcal-db pg_dump -U wendcal wendcal > wendcal_backup_$(date +%F).sql
```

Wiederherstellen:
```bash
cat wendcal_backup.sql | docker exec -i wendcal-db psql -U wendcal -d wendcal
```

---

## 📄 Lizenz

MIT License. Frei zur privaten und kommerziellen Nutzung.
