import { execFile, spawn } from 'child_process';
import path from 'path';

// Use the absolute path to the python script
const PYTHON_SCRIPT_PATH = "e:/project II/ai_module/symptom classifier/main.py";
const CHATBOT_SCRIPT_PATH = "e:/project II/ai_module/medical_chatbot/chatbot.py";

export const getMedicalAdvice = async (messages) => {
  return new Promise((resolve, reject) => {
    if (!messages || !messages.length) {
      return resolve("I am ready to help with your medical questions.");
    }

    const pythonProcess = spawn('python', [CHATBOT_SCRIPT_PATH, 'api'], {
      cwd: path.dirname(CHATBOT_SCRIPT_PATH)
    });

    let result = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      result += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error(`Chatbot error: ${errorOutput}`);
        return reject(new Error("Failed to get response from AI assistant"));
      }
      resolve(result.trim());
    });

    // Write input to stdin
    pythonProcess.stdin.write(JSON.stringify(messages));
    pythonProcess.stdin.end();
  });
};

export const triageSymptoms = async (symptoms) => {
  return new Promise((resolve, reject) => {
    if (!symptoms) {
      return resolve({ severity: "non-critical", suggestedDepartment: "General" });
    }

    // Execute the python script
    execFile('python', [PYTHON_SCRIPT_PATH, symptoms], { cwd: path.dirname(PYTHON_SCRIPT_PATH) }, (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        // Fallback to basic rule if python fails? For now just reject or return error.
        // It's safer to degrade gracefully.
        return resolve({ severity: "non-critical", suggestedDepartment: "General", error: "AI Service Unavailable" });
      }

      if (stderr) {
        console.error(`stderr: ${stderr}`);
      }

      try {
        // Parse the JSON output from the python script
        const result = JSON.parse(stdout);

        // Map the fields to what the frontend expects
        resolve({
          severity: (result.severity || "non-critical").toLowerCase(),
          suggestedDepartment: result.department || "General",
          reasoning: result.reasoning
        });
      } catch (parseError) {
        console.error(`JSON Parse error: ${parseError}, Output: ${stdout}`);
        resolve({ severity: "non-critical", suggestedDepartment: "General", error: "Invalid AI Response" });
      }
    });
  });
};

export const summarizeReport = async () => {
  return {
    doctorSummary: "Pending integration",
    patientSummary: "Pending integration",
    flags: [],
  };
};

export const checkPrescription = async () => {
  return { interactions: [], allergies: [] };
};


