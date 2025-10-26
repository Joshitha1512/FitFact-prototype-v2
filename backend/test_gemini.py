from google import generativeai as genai

# Configure API key
genai.configure(api_key="GOOGLE_API_KEY")

# Use a supported model
model = genai.GenerativeModel("models/gemini-2.5-flash")

prompt = "Explain how photosynthesis works in simple terms."

response = model.generate_content(prompt)

print("\n=== Gemini Response ===")
print(response.text)
