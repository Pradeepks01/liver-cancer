export async function generateGeminiResponse(messages) {
    try {
        const response = await fetch("http://localhost:8005/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ messages }),
        })

        if (!response.ok) {
            console.error("Chat API error:", response.status, response.statusText)
            throw new Error(`API error: ${response.status}`)
        }

        const data = await response.json()
        return data.response || "I'm having trouble responding. Please try again."
    } catch (error) {
        console.error("Chat failed:", error)
        return "Sorry, I encountered an error. Please try again."
    }
}
