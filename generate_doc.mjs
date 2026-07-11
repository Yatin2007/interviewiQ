import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

const doc = new Document({
    sections: [
        {
            properties: {},
            children: [
                new Paragraph({
                    text: "InterviewIQ Technical Documentation",
                    heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                
                new Paragraph({
                    text: "1. Project Overview",
                    heading: HeadingLevel.HEADING_2,
                }),
                new Paragraph({
                    children: [
                        new TextRun("InterviewIQ is a real-time, AI-powered mock interview application. It simulates professional interviews (Behavioral or Technical) and provides live, multi-agent AI feedback."),
                    ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                    text: "2. Architecture: Frontend & Backend",
                    heading: HeadingLevel.HEADING_2,
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "• Frontend Framework: ", bold: true }),
                        new TextRun("Built using React (Vite) and TypeScript. It uses modern React practices like Hooks (useState, useEffect) and Framer Motion for animations."),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "• Styling: ", bold: true }),
                        new TextRun("Uses Tailwind CSS configured with a custom dark-mode theme and glassmorphism aesthetic."),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "• State Management: ", bold: true }),
                        new TextRun("Uses Zustand to manage persistent user data (login state, interview history) without complex React Contexts."),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "• Backend: ", bold: true }),
                        new TextRun("There is no traditional backend database. Instead, the app handles API routing through Vite proxy to securely communicate with the AI API."),
                    ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                    text: "3. The API (The Brain)",
                    heading: HeadingLevel.HEADING_2,
                }),
                new Paragraph({
                    children: [
                        new TextRun("The core intelligence of the app is powered by Groq. "),
                        new TextRun({ text: "API Key Used: ", bold: true }),
                        new TextRun("GROQ_API_KEY. "),
                        new TextRun({ text: "Model Used: ", bold: true }),
                        new TextRun("llama-3.3-70b-versatile. Groq is used for its ultra-low latency inference, which is critical for running multiple agents in real-time."),
                    ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                    text: "4. The 4-Agent Pipeline",
                    heading: HeadingLevel.HEADING_2,
                }),
                new Paragraph({
                    children: [
                        new TextRun("When the user submits an answer, the system runs a continuous loop of four distinct AI Agents:"),
                    ],
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "1. Evaluator Agent (The Critic): ", bold: true }),
                        new TextRun("Takes the user's specific answer and grades it for structure and substance. Outputs a 1-2 sentence critique."),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "2. Memory Agent (The Historian): ", bold: true }),
                        new TextRun("Takes the critique and adds it to a persistent Memory State. Analyzes the history to find recurring weaknesses."),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "3. Learning Coach (The Strategist): ", bold: true }),
                        new TextRun("Looks at the weaknesses and formulates a plan for how to test the user next (a strict directive)."),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "4. Interviewer Agent (The Actor): ", bold: true }),
                        new TextRun("Takes the directive and formulates the actual interview question that the user hears, perfectly targeting their weakness."),
                    ],
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                    text: "5. Scorecard Generation",
                    heading: HeadingLevel.HEADING_2,
                }),
                new Paragraph({
                    children: [
                        new TextRun("Once the loop runs 6 times, a 5th specialized prompt (Scorecard Generator) analyzes the entire transcript and outputs strict JSON containing the user's final score (out of 100), strengths, weaknesses, and a skill breakdown."),
                    ],
                }),
            ],
        },
    ],
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("InterviewIQ_Documentation.docx", buffer);
    console.log("Document created successfully");
});
