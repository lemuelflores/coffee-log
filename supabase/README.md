# Supabase Edge Functions Setup

## Overview
These Edge Functions handle data synchronization between your app (using camelCase) and Supabase (using snake_case).

## Functions

### `pull` - Fetch user data from Supabase
- **Endpoint:** `/functions/v1/pull`
- **Method:** POST
- **Body:**
  ```json
  {
    "table": "beans" | "grinders" | "brew_methods" | "brews",
    "userId": "user-uuid"
  }
  ```
- **Response:** Array of documents with camelCase field names

### `push` - Sync user data to Supabase
- **Endpoint:** `/functions/v1/push`
- **Method:** POST
- **Body:**
  ```json
  {
    "table": "beans" | "grinders" | "brew_methods" | "brews",
    "documents": [...]
  }
  ```
- **Response:** Array of upserted documents with camelCase field names

## Deployment

1. **Install Supabase CLI:**
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase:**
   ```bash
   supabase login
   ```

3. **Link to your project:**
   ```bash
   supabase link --project-ref vzizjyrgbsfdevmejfoh
   ```

4. **Deploy the functions:**
   ```bash
   cd supabase
   supabase functions deploy pull
   supabase functions deploy push
   ```

## Database Setup

1. Run the initial schema SQL (if you haven't already)

2. Add missing RLS policies:
   ```bash
   supabase db execute --file add-policies.sql
   ```

## Environment Variables

The Edge Functions use these built-in environment variables (automatically available):
- `SUPABASE_URL` - Your project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (bypasses RLS)

## Field Name Mapping

The functions automatically convert between camelCase (app) and snake_case (database):

| App (camelCase) | Database (snake_case) |
|----------------|----------------------|
| roastDate      | roast_date           |
| isDefault      | is_default           |
| beanId         | bean_id              |
| methodId       | method_id            |
| grinderId      | grinder_id           |
| grindSetting   | grind_setting        |
| bloomTime      | bloom_time           |
| updatedAt      | updated_at           |
| createdAt      | created_at           |
