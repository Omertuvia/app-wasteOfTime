# pipelines-app 🚀

An animated "when system does devops" page for practicing CI/CD: waving rainbow letters, a commit → build → test → deploy pipeline that lights up on a loop, a rocket orbiting it all, a starfield and click-for-fireworks.
It has no npm dependencies, so there's no `npm install` step to fail.

## Run locally (needs Node 20+)

```powershell
npm start        # http://localhost:8080 (set $env:PORT to change it)
npm test         # runs the tests with Node's built-in test runner
```

## Run in Docker

```powershell
docker build -t pipelines-app .
docker run -p 8080:8080 pipelines-app   # host:container; change the left side for another host port
```

## Endpoints

| Path        | What it returns                                  |
|-------------|--------------------------------------------------|
| `/`         | The animated page                                |
| `/health`   | `{"status":"ok"}`, for health checks and probes  |
| `/api/info` | Message, version, hostname, start time           |

## CI/CD tips

- **CI**: run `npm test`, then `docker build`.
- **Versioning**: the version lives in [`version.txt`](version.txt). Bump it by hand (e.g. `1.0.0` → `1.0.1`), commit, push,
  and watch the bottom-right corner of the deployed page change. That's your proof the new build went live.
- **Deploy check**: after deploying, poll `/health` to confirm the app came up.
