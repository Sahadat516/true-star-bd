# API Standards

## REST Naming Conventions
- URLs must be kebab-case and plural (e.g., `/api/v1/users`)
- Use proper HTTP methods: GET, POST, PUT, PATCH, DELETE

## Error Response Schema
```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Input validation failed",
    "details": []
  },
  "meta": { "requestId": "abc-123" }
}
```

## Pagination
Use cursor-based pagination for high volume lists: `?cursor=ey...&limit=20`
