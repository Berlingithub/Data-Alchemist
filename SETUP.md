# Data Alchemist Setup Guide

## OpenAI API Key Setup

### Step 1: Get Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Give it a name (e.g., "Data Alchemist")
5. Copy the generated API key (it starts with `sk-`)

### Step 2: Create Environment File

1. In your project root directory (`data-alchemist/`), create a file named `.env.local`
2. Add the following content to the file:

```env
NEXT_PUBLIC_OPENAI_API_KEY=sk-your_actual_api_key_here
```

**Important:** Replace `sk-your_actual_api_key_here` with your actual OpenAI API key.

### Step 3: Restart the Development Server

1. Stop the current development server (Ctrl+C)
2. Run the development server again:
   ```bash
   npm run dev
   ```

### Step 4: Verify Setup

1. Open your browser and go to `http://localhost:4001`
2. You should see the Data Alchemist application without the OpenAI error
3. The AI features should now be enabled

## Troubleshooting

### Error: "dangerouslyAllowBrowser" Error

If you see an error about `dangerouslyAllowBrowser`, it means:
- The OpenAI API key is not properly configured
- The `.env.local` file is missing or has incorrect content
- The development server needs to be restarted

**Solution:**
1. Check that your `.env.local` file exists and contains the correct API key
2. Make sure the API key starts with `sk-`
3. Restart the development server

### Error: "API key not configured"

If you see a warning about API key not being configured:
1. Verify your `.env.local` file exists in the project root
2. Check that the API key is correctly formatted
3. Restart the development server

### File Structure

Your project should look like this:
```
data-alchemist/
├── .env.local          # Your API key file (create this)
├── src/
├── public/
├── package.json
└── README.md
```

## Security Notes

- Never commit your `.env.local` file to version control
- The `.env.local` file is already in `.gitignore`
- Keep your API key secure and don't share it publicly
- Monitor your OpenAI usage to avoid unexpected charges

## Next Steps

Once the API key is configured:
1. Upload sample data files from `public/sample-data/`
2. Test the AI features by asking questions in the natural language bar
3. Explore the validation and rule-building features
4. Export your cleaned data and rules

## Support

If you continue to have issues:
1. Check the browser console for detailed error messages
2. Verify your OpenAI account has sufficient credits
3. Ensure your API key has the correct permissions
4. Try regenerating your API key if needed

