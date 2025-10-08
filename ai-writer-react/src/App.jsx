import { Box, Button, CircularProgress, Container, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material'
import axios from 'axios'
import { useState } from 'react'
import './App.css'

function App() {
  const [emailContent, setEmailContent] = useState('')
  const [tone, setTone] = useState('')
  const [generateReply, setGenerateReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [errMsg, setErrMsg] = useState('')

  const handleSubmit = async () => {
    setLoading(true)
    setErrMsg('')

    try {
      const response = await axios.post("http://localhost:8080/api/email/generate", {
        emailContent, tone
      })
      setGenerateReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data))
    } catch (error) {
      setErrMsg("Failed to generate email reply")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="md" sx={{py:4}}>
      <Typography variant='h4' component="h4" gutterBottom sx={{mb:3}}>
        Email Reply Generator
      </Typography>
      <Box >
        <TextField fullWidth multiline rows={6} variant='outlined' label="Original Email Content"
          value={emailContent || ''} sx={{ mb: 2 }}
          onChange={e => setEmailContent(e.target.value)} />
        
        <FormControl fullWidth sx={{mt:3, mb:4}}>
          <InputLabel>Tone (Optional)</InputLabel>
          <Select value={tone || ''} label={"Tone (Optional)"} onChange={e => setTone(e.target.value)}>
            <MenuItem value="none">None</MenuItem>
            <MenuItem value="professional">Professional</MenuItem>
            <MenuItem value="casual">Casual</MenuItem>
            <MenuItem value="friendly">Friendly</MenuItem>
          </Select>
        </FormControl>

        <Button fullWidth variant='contained' onClick={handleSubmit} disabled={!emailContent || loading}>
          {loading ? <CircularProgress size={24} /> : "Generate Reply"}
        </Button>
      </Box>

      {errMsg && <Typography color='error' sx={{ mb: 3 }}>{errMsg}</Typography>}
      
      {generateReply && (
        <Box sx={{ mt: 3 }} >
          <Typography variant='h6' gutterBottom >Generate Reply:</Typography>
          <TextField fullWidth multiline rows={6} variant='outlined' value={generateReply || ''}
            slotProps={{ input: { readOnly: true } }} />
          <Button variant='outlined' sx={{ mt: 2 }}
          onClick={() => navigator.clipboard.writeText(generateReply)}>Copy to clipboard</Button>
        </Box>
      )}
    </Container>
  )
}

export default App
