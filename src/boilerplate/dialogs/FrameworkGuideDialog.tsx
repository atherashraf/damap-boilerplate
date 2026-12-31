import { Alert, Stack, Typography } from "@mui/material";
import GuideDialog, { type GuideDialogProps } from "../components/GuideDialog";
import GuideCode from "../components/GuideCode";
import GuideFlow from "../components/GuideFlow";

const paths = `src/
├── portals/             # Application-specific features
└── libs/
    ├── damap/           # Official library, pinned Git submodule
    └── damap_update/    # Proposed reusable enhancements
        └── README.md`;

const install = `git submodule update --init --recursive
git submodule status
npm ci
Copy-Item .env.example .env.development.local
npm run dev`;

const inspect = `git status -sb
git -C src/libs/damap status -sb
git -C src/libs/damap rev-parse HEAD`;

const aliases = `// Official reusable component:
import MapView from "@damap/components/map/MapView";

// Example only: import a proposed, host-tracked component explicitly.
// First create the corresponding file in damap_update.
import ProposedControl from
    "@damap_update/components/map/toolbar/controls/ProposedControl";`;

const checks = `npm run lint
npm run test
npm run build
# Only when a dedicated DAMapQL test backend is configured:
npm run test:integration`;

const upgrade = `# Start with both working trees clean.
git submodule update --remote src/libs/damap
npm install
npm run lint
npm run test
npm run build
git add src/libs/damap package.json package-lock.json
git commit -m "Update DAMap library"
git push --recurse-submodules=check`;

const maintainer = `# For authorized DAMap maintainers, from the application root:
.\\submodule-v1.bat

# After reviewing a Pull, verify the branch before editing:
git -C src/libs/damap status -sb
# Commit and publish library changes, then update the parent reference.
# Never commit a library reference that other developers cannot fetch.`;

export default function FrameworkGuideDialog(props: GuideDialogProps) {
    return (
        <GuideDialog {...props} title="Framework Development Guide" tabs={[
            {
                label: "Setup",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Use the recorded DAMap revision</Typography>
                        <GuideCode label="Application folder structure" code={paths} />
                        <GuideCode label="Fresh checkout — PowerShell" code={install} />
                        <Typography variant="body2" color="text.secondary">
                            Initialize the submodule before npm installation. Copy the environment
                            example only if a local file does not already exist. Developers need
                            read access to DAMap; normal application contributors need not have
                            DAMap write access. A detached HEAD is normal for a pinned submodule.
                        </Typography>
                        <GuideCode label="Inspect repositories and record the base commit" code={inspect} />
                        <Alert severity="info">
                            For routine installation use the pinned revision, not an automatic
                            upgrade to main. Do not add a subtree on the existing submodule path.
                        </Alert>
                    </Stack>
                ),
            },
            {
                label: "Propose changes",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Separate application and framework development</Typography>
                        <GuideFlow steps={[
                            { title: "Application feature", description: "Implement domain-specific behavior inside the portal" },
                            { title: "Proposed framework enhancement", description: "Record the DAMap base commit and prepare only the required reusable files" },
                            { title: "Host repository contribution", description: "Use damap_update explicitly, add tests and submit for review" },
                            { title: "DAMap maintainer", description: "Integrates approved changes into the official library" },
                        ]} />
                        <GuideCode label="Explicit source aliases" code={aliases} />
                        <Alert severity="warning">
                            @damap_update is not a transparent override. Imports in the official
                            library still resolve to the official source. Do not duplicate core
                            contexts, singletons or MapVM instances. For changes that require
                            coordinated modifications across the library, work in a DAMap branch
                            or submit a patch for maintainer review instead.
                        </Alert>
                        <Typography variant="body2" color="text.secondary">
                            Preserve the original directory structure for proposed files, document
                            why the change belongs in the framework, and avoid domain-specific
                            dependencies. Ensure the test configuration includes the proposed
                            tests: the original template excludes src/libs/**; narrow that exclusion
                            to src/libs/damap/** in both Vitest configs and tsconfig.node.json when
                            testing proposals. Ordinary host tests can also exercise proposed
                            components from a portal's test directory.
                        </Typography>
                    </Stack>
                ),
            },
            {
                label: "Validation",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Check the application before publishing</Typography>
                        <GuideCode label="Validation commands" code={checks} />
                        <Typography variant="body2" color="text.secondary">
                            Shared test infrastructure belongs in tests/helpers; domain-specific tests
                            belong in the appropriate root-level tests directory. Unit tests run without DAMapQL.
                            Integration tests use a separate non-production backend and environment
                            configuration. Follow tests/README.md.
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Check local and server authentication, map readiness, custom tool cleanup,
                            layer removal, portal permissions and both themes as applicable. Add
                            regression tests for the problem being fixed. Keep local environment
                            overrides and credentials outside Git.
                        </Typography>
                    </Stack>
                ),
            },
            {
                label: "Publish & update",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Publish the library first, then pin the host</Typography>
                        <GuideCode label="Maintainer synchronization utility" code={maintainer} />
                        <Typography variant="body2" color="text.secondary">
                            The root script is intended for deliberate library upgrades or
                            authorized development on main. It refuses uncommitted submodule
                            changes, uses fast-forward-only pulls and does not force push.
                            It does not commit the host reference for you.
                        </Typography>
                        <GuideCode label="Deliberately upgrade the application's DAMap revision" code={upgrade} />
                        <Typography variant="body2" color="text.secondary">
                            After the approved enhancement is available in the official library,
                            switch the relevant imports back to @damap, remove only integrated
                            proposed files and validate again before committing. Review
                            package-lock.json changes when the library dependencies change.
                            Other applications can then update their own DAMap revisions.
                        </Typography>
                    </Stack>
                ),
            },
        ]} />
    );
}
