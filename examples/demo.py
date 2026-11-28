"""A 30-second tour of AgentGit using the committed example run. No model, no
database and no network: everything runs from the recording in examples/agent-ci.

    uv run python examples/demo.py

It uses a throwaway store in a temp directory and prints each command it runs.
"""

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent
BUNDLE = HERE / "agent-ci" / "coding-agent-fixes-add.bundle.json"
# Postgres is optional; point at a dead address so the demo never waits on it.
NO_DB = "postgresql+psycopg://nobody:nobody@127.0.0.1:1/none"


def agentgit(home: str, *args: str) -> subprocess.CompletedProcess[str]:
    print(f"\n$ agentgit {' '.join(args)}")
    env = {**os.environ, "AGENTGIT_HOME": home, "DATABASE_URL": NO_DB}
    done = subprocess.run(
        [sys.executable, "-m", "agentgit_cli", *args],
        capture_output=True,
        text=True,
        env=env,
        check=False,
    )
    print(done.stdout.rstrip() or done.stderr.rstrip())
    return done


def main() -> None:
    with tempfile.TemporaryDirectory() as home:
        print("1. Import a recorded run of a coding agent fixing a bug.")
        run_id = agentgit(home, "unbundle", str(BUNDLE)).stdout.strip()

        print("\n2. Where did the time go?")
        agentgit(home, "stats", run_id[:12])

        print("\n3. Fork the run at its last step with a different tool result.")
        edited = json.dumps({"content": [{"type": "text", "text": "disk full"}], "isError": True})
        fork = agentgit(home, "fork", run_id[:12], "--at", "4", "--result", edited)
        fork_id = fork.stdout.strip()

        print("\n4. Diff the original and the fork, path by path.")
        agentgit(home, "diff", run_id[:12], fork_id[:12])

        print("\n5. Check the store is intact (every object re-hashed).")
        agentgit(home, "verify")

        print("\n6. Replay the run against the real agent, with no model and no tool server.")
        agentgit(home, "ci", "run", str(HERE / "agent-ci"))


if __name__ == "__main__":
    main()
