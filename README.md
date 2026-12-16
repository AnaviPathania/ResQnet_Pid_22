# ResQnet — AVINYA presentation build

ResQnet is a student-built React prototype for coordinated emergency medical resource discovery. The current build uses sample data and browser LocalStorage. It does **not** contact hospitals, reserve beds, allocate blood, dispatch ambulances, or operate a live helpline.

## Run on Windows (PowerShell)

Use Node.js `20.19+` or `22.12+` (Vite 8 requirement).

```powershell
cd path\to\project
node -v
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). For a quality check:

```powershell
npm run lint
npm run build
```

If the project was copied from another operating system, do not copy its `node_modules`; `npm ci` installs the correct platform-specific packages from `package-lock.json`.

## Recommended live demo (about 2 minutes)

1. Open the landing page and select **Request SOS**.
2. Choose **Ludhiana** and **Model Town** as the demo location.
3. On the emergency dashboard, open **Emergency SOS**.
4. Choose **Accident**.
5. Keep all three resources selected: Ambulance, Hospital bed and Blood.
6. Choose **ICU**, blood group **O-**, and **3 units**.
7. Create the request.
8. On the matching page, explain the three sample matches:
   - City Care Hospital — ICU bed in Model Town.
   - Hope Blood Bank — 5 O- units in Guru Nanak Nagar. This demonstrates area expansion because the Model Town and Civil Lines sample records do not satisfy the 3-unit requirement.
   - PB-08-AX-1234 — available sample ambulance in Model Town, with an illustrative ETA.
9. Open the Emergency Chain and then Track Request. Point out that the same generated request ID is carried through the flow.

## Useful test cases

- **Area expansion:** Ludhiana → Model Town → Accident → all resources → ICU → O- → 3 units. Blood should be matched in Guru Nanak Nagar.
- **Insufficient blood:** use O- and 6 units. The blood result should show unavailable in the current sample data.
- **Unsupported sample city:** choose Delhi. The app should clearly report that this demo dataset currently covers Ludhiana only, rather than showing unrelated resources as nearby.
- **Validation:** submit SOS without an emergency type or with all resource checkboxes cleared. The form should stop and show a message.

## Prototype boundaries to explain to judges

- Matching, distances, stock, record freshness and ETA are simulated from local sample data. They are not live GPS or verified facility feeds.
- Match scores are illustrative ranking values, not medical triage scores.
- Request creation and tracking persist in the browser's LocalStorage. Facility confirmation and real dispatch are not connected.
- Real deployment would require verified facility onboarding, secure backend APIs, live inventory updates, identity/access controls, audit logs and emergency-service integrations.

## Main implementation updates in this build

- Consistent, larger landing hero and calmer hover behaviour.
- Route changes reset scroll position; global smooth scrolling and page-slide movement are removed.
- Emergency routes use their own page headers without a duplicate global navbar/footer.
- SOS captures emergency type, required resources, bed type, blood group and units.
- Shared sample-data matching generates a request ID, match explanations, area-expansion results and LocalStorage persistence.
- Matching, Emergency Chain and tracking pages read the same saved request.
- Blood and ambulance request actions now create a saved demo request.
- Fake dispatch claims and invented ResQnet contact details were removed; the footer points to India's 112 emergency number for real emergencies.
