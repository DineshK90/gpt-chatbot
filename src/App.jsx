import { useState } from "react"
import axios from "axios"

export default function App() {

    const [prompt, setPrompt] = useState("")
    const [messages, setMessages] = useState([])
    const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const res = await axios.post('http://localhost:3000/api/generate', { prompt })
     const data = res.data
     if(data.reply){
      const userMessage = {sender: 'user', text: prompt}
        const aiMessage = {sender: 'ai', text: data.reply}
        setMessages([...messages, userMessage, aiMessage])


      setPrompt('') 
     } else {
      throw new Error("Unexpected response format from server")
     }
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    }
  }

  return (
  <div className="container">
      <div className="text-center">
        <div className="header-container">
          <h1 className="text-center my-4">Sigmund</h1>
          <p>The Sigma School Chatbot</p>
        </div>
      </div>
  <div className="row col-lg-12">
    <div className="chat-container">
      {messages.map((msg, index) => {
        return <div key={index} className={`message-bubble ${msg.sender}`}>{msg.text}</div>
      
      })}
    </div>
    <form className="form-container" onSubmit={handleSubmit}>
      <input onChange={(e) => setPrompt(e.target.value)} value={prompt} type="text" className="form-control row" placeholder="Type your message..." />
      <button type="submit" className="btn btn-primary">Submit</button>
    </form>
    {error && <div className="alert alert-danger mt-4" >{error}</div>}
  </div>

  </div>
  ) 
}