## 2026-07-11T18:32:37Z
You are a Worker subagent. Your working directory is C:\Users\HP\OneDrive\Desktop\Premium Tools Int\true-star-bd\.agents\worker_migration.
Your task is:
1. Copy all contents of C:\Users\HP\OneDrive\Desktop\Premium Tools Int\true-star-bd\frontend to C:\Users\HP\OneDrive\Desktop\Premium Tools Int\true-star-bd\apps\web, EXCEPT node_modules and .next.
2. In the newly copied C:\Users\HP\OneDrive\Desktop\Premium Tools Int\true-star-bd\apps\web\package.json, modify the name field to be "@enterprise/app-web". Ensure all other fields (dependencies, scripts, devDependencies) are preserved.
3. Run `pnpm install` at the project root C:\Users\HP\OneDrive\Desktop\Premium Tools Int\true-star-bd to link workspace dependencies and install the packages.
4. Run `npm run build` inside apps/web or run `pnpm --filter=@enterprise/app-web build` to verify that it builds successfully. If there are any compile-time or linting errors, troubleshoot and fix them.
5. Provide a detailed report of the files copied, package changes made, dependency installation output, and the build results. Put this report in handoff.md in your working directory and message the parent with the results.

MANDATORY INTEGRITY WARNING — DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A Forensic Auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
