REM ============================================================
REM DAMap Submodule Synchronization Utility
REM Version: 1.0
REM ============================================================
REM
REM Purpose:
REM ------------------------------------------------------------
REM Synchronizes the DAMap library with the remote damap-lib
REM repository when DAMap is integrated as a Git submodule.
REM
REM Expected project structure:
REM
REM   application-root/
REM       src/libs/damap/       - DAMap Git submodule
REM       .gitmodules
REM       submodule-v1.bat      - This utility
REM
REM Operations:
REM ------------------------------------------------------------
REM [1] Pull
REM     - Initialize the submodule if required.
REM     - Fetch the latest DAMap changes.
REM     - Switch to the configured development branch.
REM     - Update the library using a fast-forward-only merge.
REM
REM [2] Push
REM     - Verify that DAMap has no uncommitted changes.
REM     - Verify that DAMap is on the configured branch.
REM     - Publish committed changes to the DAMap repository.
REM
REM Development workflow:
REM ------------------------------------------------------------
REM 1. Run this script and select Pull before development.
REM 2. Implement changes in DAMap.
REM 3. Commit changes inside the DAMap submodule:
REM
REM    git -C src/libs/damap add .
REM    git -C src/libs/damap commit -m "Describe changes"
REM
REM 4. Run this script and select Push.
REM 5. Test the host application.
REM 6. Commit the updated submodule reference:
REM
REM    git add src/libs/damap
REM    git commit -m "Update DAMap library"
REM    git push
REM
REM Permissions:
REM ------------------------------------------------------------
REM Pull requires read access to the DAMap repository.
REM Push requires write access to the DAMap repository.
REM Write access to the host application does not automatically
REM grant write access to DAMap.
REM
REM Safety:
REM ------------------------------------------------------------
REM - No force push.
REM - No automatic commits.
REM - No automatic push of the host application.
REM - No intentional discarding of uncommitted changes.
REM - No automatic switching away from another named branch.
REM
REM For ordinary application installation, use:
REM
REM    git submodule update --init --recursive
REM
REM This installs the exact DAMap revision recorded by the
REM application without upgrading to the latest main branch.
REM
REM This utility is intended for active DAMap development
REM and deliberate library upgrades.
REM
REM ============================================================
@echo off
setlocal EnableExtensions

set "PREFIX=src/libs/damap"
set "REMOTE=origin"
set "BRANCH=main"

REM ==================================================
REM Move to application root
REM ==================================================

pushd "%~dp0"
if errorlevel 1 exit /b 1

REM ==================================================
REM Validate submodule
REM ==================================================

git ls-files --stage -- "%PREFIX%" | findstr /b "160000 " >nul

if errorlevel 1 (
    echo ERROR: DAMap is not registered as a Git submodule.
    goto error
)

REM ==================================================
REM Menu
REM ==================================================

echo.
echo ================================================
echo          DAMap Submodule Synchronization
echo ================================================
echo.
echo   [1] Pull - Update DAMap
echo   [2] Push - Publish DAMap changes
echo.

choice /c 12 /n /m "Select operation [1/2]: "

if errorlevel 255 goto error
if errorlevel 2 goto do_push
if errorlevel 1 goto do_pull

goto error


REM ==================================================
REM PULL
REM ==================================================

:do_pull

echo.
echo Initializing DAMap submodule if necessary...

if not exist "%PREFIX%\.git" (
    git submodule update --init --recursive -- "%PREFIX%"
    if errorlevel 1 goto error
)

call :check_clean
if errorlevel 1 goto error

echo Fetching DAMap from origin...

git -C "%PREFIX%" fetch "%REMOTE%"
if errorlevel 1 goto error

call :get_branch

REM Refuse to switch away from another development branch.

if defined CURRENT_BRANCH (
    if not "%CURRENT_BRANCH%"=="%BRANCH%" (
        echo ERROR: DAMap is on branch %CURRENT_BRANCH%.
        echo Switch to %BRANCH% explicitly before continuing.
        goto error
    )
)

REM Protect unpublished commits made in detached HEAD.

if not defined CURRENT_BRANCH (
    git -C "%PREFIX%" merge-base --is-ancestor HEAD "%REMOTE%/%BRANCH%"

    if errorlevel 1 (
        echo ERROR: Detached HEAD contains a revision not on origin/main.
        echo Save your work on a branch before continuing.
        goto error
    )
)

echo Switching DAMap to %BRANCH%...

git -C "%PREFIX%" show-ref --verify --quiet "refs/heads/%BRANCH%"

if errorlevel 1 (
    git -C "%PREFIX%" switch -c "%BRANCH%" --track "%REMOTE%/%BRANCH%"
) else (
    git -C "%PREFIX%" switch "%BRANCH%"
)

if errorlevel 1 goto error

echo Updating DAMap...

git -C "%PREFIX%" merge --ff-only "%REMOTE%/%BRANCH%"
if errorlevel 1 goto error

echo.
echo DAMap successfully updated.
echo Review and commit the updated submodule reference.
goto success


REM ==================================================
REM PUSH
REM ==================================================

:do_push

if not exist "%PREFIX%\.git" (
    echo ERROR: DAMap submodule is not initialized.
    goto error
)

call :check_clean
if errorlevel 1 goto error

call :get_branch

if not "%CURRENT_BRANCH%"=="%BRANCH%" (
    echo ERROR: DAMap must be on branch %BRANCH% before pushing.
    echo Current branch: %CURRENT_BRANCH%
    goto error
)

echo.
echo Pushing DAMap changes to %REMOTE%/%BRANCH%...

git -C "%PREFIX%" push "%REMOTE%" "%BRANCH%"

if errorlevel 1 goto error

echo.
echo DAMap successfully published.
echo Review and commit the updated submodule reference.

goto success


REM ==================================================
REM CHECK WORKING TREE
REM ==================================================

:check_clean

for /f "delims=" %%S in ('git -C "%PREFIX%" status --porcelain') do (
    echo ERROR: DAMap contains uncommitted changes.
    echo Commit or stash your DAMap changes first.
    exit /b 1
)

exit /b 0


REM ==================================================
REM GET CURRENT BRANCH
REM ==================================================

:get_branch

set "CURRENT_BRANCH="

for /f "delims=" %%B in ('git -C "%PREFIX%" branch --show-current') do (
    set "CURRENT_BRANCH=%%B"
)

exit /b 0


REM ==================================================
REM SUCCESS
REM ==================================================

:success

echo.
git submodule status -- "%PREFIX%"

echo.
echo Done.

popd
exit /b 0


REM ==================================================
REM ERROR
REM ==================================================

:error

echo.
echo Operation failed.

popd
exit /b 1