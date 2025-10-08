console.log("Email Writer Extension - content script loaded")

const createAIButton = () => {
  const button = document.createElement('div')
  button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3'
  button.style.marginRight = '8px'
  button.innerHTML = 'AI Reply'
  button.setAttribute('role', 'button')
  button.setAttribute('data-tooltip', 'Generate AI Reply')
  return button
}

const findComposeToolbar = () => {
  const selectors = ['.btC', '.aDh', '[role="toolbar"]', '.gU.Up']
  for(const selector of selectors) {
    const toolbar = document.querySelector(selector)
    if (toolbar) return toolbar
    return null
  }
}

const getEmailContent = () => {
  const selectors = ['.h7', '.a3s.aiL', '.gmail_quote', '[role="presentation"]']
  for(const selector of selectors) {
    const content = document.querySelector(selector)
    if (content) return content.innerText.trim()
    return ''
  }
}

const injectButton = () => {
  const existBtn = document.querySelector('.ai-reply-btn')
  if (existBtn) existBtn.remove()

  const toolbar = findComposeToolbar()
  if (!toolbar) {
    console.log("Toolbar not found")
    return
  }

  console.log("Toolbar found, creating an AI Button")
  const aiButton = createAIButton()
  aiButton.classList.add("ai-reply-btn")

  aiButton.addEventListener('click', async () => {
    try {
      aiButton.innerHTML = 'Generating...'
      aiButton.disabled = true

      const emailContent = getEmailContent()
      const response = await fetch('http://localhost:8080/api/email/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          emailContent: emailContent,
          tone: "professional"
        })
      })

      if (!response.ok) {
        throw new Error('API Request Failed')
      }
      const generateReply = await response.text()

      const composeBox = document.querySelector('[role="textbox"][g_editable="true"]')
      if (composeBox) {
        composeBox.focus()
        document.execCommand('insertText', false, generateReply)
        // const selection = window.getSelection()
        // const range = selection.getRangeAt(0)
        // range.deleteContents()
        // range.insertNode(document.createTextNode(generateReply))
      } else {
        console.log("compose box was not found")
      }

    } catch (error) {
      console.log(error)
      alert("API Request Failed")
    }
    finally {
      aiButton.innerHTML = 'AI Reply'
      aiButton.disabled = false
    }
  })

  toolbar.insertBefore(aiButton, toolbar.firstChild)
}

const observer = new MutationObserver((mutations) => {
  for(const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes)
    const hasComposeElements = addedNodes.some(node => 
      node.nodeType === Node.ELEMENT_NODE && 
      (node.matches('.aDh, .btC, [role="dialog"]') || node.querySelector('.aDh, .btC, [role="dialog"]'))
    )

    if (hasComposeElements) {
      console.log("compose window detected")
      setTimeout(injectButton, 500)
    }
  }
})

observer.observe(document.body, {
  childList: true,
  subtree: true
})