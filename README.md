
# ToDarija 🇲🇦

ToDarija is an AI-powered Chrome extension that translates text into Moroccan Darija directly from the browser.

This project was developed as part of the Artificial Intelligence module of the MQL Master's program.

## Features

- AI-powered Moroccan Darija translation
- Translation of English and French text
- Text selection from web pages
- Chrome popup and side panel
- Copy and clear functionality
- Simple Moroccan-inspired user interface

## Technologies

### Backend

- Java 21
- Jersey (JAX-RS)
- Jetty
- Maven
- Jackson
- OpenRouter API

### Frontend

- HTML5
- CSS3
- JavaScript
- Chrome Extension Manifest V3

## Application Architecture

The application follows a client-server architecture.

The Chrome extension sends translation requests to the Java REST API, which communicates with a large language model through OpenRouter.

[View Application Architecture](docs/architecture.pdf)

## Project Structure

```
ToDarija/
├── backend/
├── chrome-extension/
├── docs/
├── .gitignore
└── README.md
```

## Prerequisites

- Java 21
- Maven
- Google Chrome
- An OpenRouter API key

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ToDarija.git
cd ToDarija
```

### 2. Configure the API key

Create an API key at https://openrouter.ai/.

On Windows PowerShell:

```powershell
$env:OPENROUTER_API_KEY = "YOUR_API_KEY"
```

The API key is stored in an environment variable for security reasons.

### 3. Run the backend

```bash
cd backend
mvn clean install
mvn jetty:run
```

The REST API is available at:

```
http://localhost:8080/translator
```

### 4. Install the Chrome extension

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the `chrome-extension` folder.
6. Open ToDarija from the Chrome toolbar.

## REST API

### Translate text

- Method: POST
- Endpoint: `/translator/ask`
- Content-Type: `application/x-www-form-urlencoded`
- Parameter: `text`

Example JSON response:

```json
{
  "translation": "السلام، كيداير؟"
}
```

## AI Integration

ToDarija uses OpenRouter to access available free AI models.

Prompt engineering techniques are used to improve translation quality:

- Role prompting
- Few-shot prompting
- Output constraints
- Temperature adjustment

## Future Improvements

- Voice input
- Audio pronunciation
- Improved translation accuracy

## Author

Hiba El Azzouzy

Master MQL - Artificial Intelligence Project

Supervised by Professor El Habib Nfaoui

Academic Year: 2026–2027
