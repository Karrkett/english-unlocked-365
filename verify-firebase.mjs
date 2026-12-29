// A failed preflight leaves the existing Pages deployment intact.
const {
  NEXT_PUBLIC_FIREBASE_API_KEY: key,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: project,
  NEXT_PUBLIC_FIREBASE_APP_ID: app,
  GITHUB_REPOSITORY_OWNER: owner,
} = process.env;
if (!key || !project || !app || !owner)
  throw Error("Missing Firebase or Pages configuration");
const response = await fetch(
  "https://identitytoolkit.googleapis.com/v1/projects?key=" +
    encodeURIComponent(key),
  { signal: AbortSignal.timeout(15000) },
);
if (!response.ok)
  throw Error(
    "Check Firebase Authentication and Web SDK key (HTTP " +
      response.status +
      ")",
  );
const { projectId, authorizedDomains } = await response.json();
if (![project, app.split(":")[1]].includes(String(projectId)))
  throw Error("Firebase key belongs to another project");
const domain = owner.toLowerCase() + ".github.io";
if (!authorizedDomains?.includes(domain))
  throw Error(
    "Add " + domain + " to Firebase Authentication authorized domains",
  );
console.log("Firebase Auth recognizes this project and Pages domain.");
