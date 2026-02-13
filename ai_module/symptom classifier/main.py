import os
import json
from groq import Groq
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize Groq client
client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

def triage_symptoms(symptoms_text):
    """
    Sends symptoms to Groq (Llama 3) and returns a JSON object.
    """
    
    # We use Llama 3 70B for high accuracy, or you can use "llama3-8b-8192" for speed
    model = "llama-3.3-70b-versatile" 
    
    system_prompt = """
    You are a medical triage AI. Your output must be strictly valid JSON.
    
    Task:
    1. First, check if the input is related to medical symptoms or health issues.
    2. If the input is NOT related to medical symptoms (e.g. general chit-chat, programming questions, random text), return:
       {
         "severity": "INVALID",
         "department": "N/A",
         "reasoning": "Input is not related to medical symptoms."
       }
    3. If valid medical input:
       - Analyze the symptoms.
       - Classify severity as "Critical" or "Non-Critical".
       - Identify the correct medical department.
    
    JSON Schema for medical input:
    {
      "severity": "Critical",
      "department": "Cardiology",
      "reasoning": "Brief explanation"
    }
    """

    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": f"Symptoms: {symptoms_text}"
                }
            ],
            model=model,
            
            # This forces the model to output valid JSON
            response_format={"type": "json_object"}, 
            
            temperature=0, # Keep it deterministic/factual
        )

        # Get the response content
        result_text = chat_completion.choices[0].message.content
        
        # Parse text into a Python Dictionary
        return json.loads(result_text)

    except Exception as e:
        return {"error": str(e)}

# --- TESTING ---
if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        # Join all arguments in case the symptom string wasn't quoted properly (though it should be)
        symptoms = " ".join(sys.argv[1:])
        result = triage_symptoms(symptoms)
        print(json.dumps(result))
    else:
        print("--- Test 1: Critical Case ---")
        symptoms_1 = "fever and common cold."
        print(f"Input: {symptoms_1}")
        result_1 = triage_symptoms(symptoms_1)
        print(json.dumps(result_1, indent=2))

        print("\n--- Test 2: Dermatology Case ---")
        symptoms_2 = "blood in vomit."
        print(f"Input: {symptoms_2}")
        result_2 = triage_symptoms(symptoms_2)
        print(json.dumps(result_2, indent=2))