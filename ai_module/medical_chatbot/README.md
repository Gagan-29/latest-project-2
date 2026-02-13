# Medical Chatbot Module

This directory contains a specialized AI chatbot designed to handle non-critical medical inquiries.

## Features
- Provides general medical information and guidance for non-emergency situations.
- strictly refuses to answer non-medical questions (e.g. general knowledge, coding, jokes).
- Instructs users to seek emergency help for critical conditions.

## Usage

1. Ensure you have the required dependencies installed:
   ```bash
   pip install -r requirements.txt
   ```

2. Make sure the `.env` file contains your `GROQ_API_KEY`.

3. Run the chatbot interactively:
   ```bash
   python chatbot.py
   ```

4. Or import it in your Python code:
   ```python
   from chatbot import get_medical_response
   response = get_medical_response([{"role": "user", "content": "I have a sore throat."}])
   print(response)
   ```

## Configuration
The chatbot uses the Llama 3.3 70B Versatile model via Groq API. You can change the model in `chatbot.py`.
