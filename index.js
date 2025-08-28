import { startUdpServer, createResponse, createTxtAnswer } from 'denamed';
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });

const startServer = () => {
    startUdpServer(
        async (query) => {
            console.log('Received Query:', query);

            if (!query.questions || query.questions.length === 0) {
                console.error('No questions found in query.');
                return createResponse(query, []);
            }

            const question = query.questions[0];
            console.log('Question:', question);
            const prompt = `Answer the question in one word or sentence. Question: ${question.name.split('.').join('')}`;

            try {
                const result = await model.generateContent(prompt);
                const responseText = result.response.text();
                return createResponse(
                    query,
                    [createTxtAnswer(question, responseText)]
                );
            } catch (error) {
                console.error('Error generating response:', error);
                return createResponse(query, [createTxtAnswer(question, 'Error generating response')]);
            }
        },
        { port: 9091 }
    );

    console.log('UDP Server started on port 9091');
};

startServer();
