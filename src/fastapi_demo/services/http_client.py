import httpx
from fastapi import HTTPException

client: httpx.AsyncClient | None = None


async def fire_request(
    method: str,
    url: str,
    headers: dict[str, str],
    body: dict[str, object] | None,
) -> tuple[int, dict[str, str], str, float]:
    if client is None:
        raise RuntimeError("HTTP client is not initialized")
    try:
        response = await client.request(
            method=method.upper(),
            url=url,
            headers=headers,
            json=body,
        )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"Upstream request failed: {exc}") from exc

    elapsed_ms = response.elapsed.total_seconds() * 1000
    response_headers = dict(response.headers)
    return response.status_code, response_headers, response.text, elapsed_ms
