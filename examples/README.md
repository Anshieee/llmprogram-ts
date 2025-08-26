# LLM Program TypeScript Example

This is an example of how to use the `llmprogram` TypeScript library.

## Installation

```bash
npm install llmprogram
```

## Usage

Create a YAML program file (`sentiment_analysis.yaml`):

```yaml
name: sentiment_analysis
description: Analyzes the sentiment of a given text.
version: 1.0.0

model:
  provider: openai
  name: gpt-4.1-mini
  temperature: 0.5
  max_tokens: 100
  response_format: json_object

system_prompt: |
  You are a sentiment analysis expert. Analyze the sentiment of the given text and return a JSON response with the following format:
  - sentiment (string): "positive", "negative", or "neutral"
  - score (number): A score from -1 (most negative) to 1 (most positive)

input_schema:
  type: object
  required:
    - text
  properties:
    text:
      type: string
      description: The text to analyze.

output_schema:
  type: object
  required:
    - sentiment
    - score
  properties:
    sentiment:
      type: string
      enum: ["positive", "negative", "neutral"]
    score:
      type: number
      minimum: -1
      maximum: 1

template: |
  Analyze the following text:
  {{text}}
```

Create a TypeScript file (`index.ts`):

```typescript
import { LLMProgram } from 'llmprogram';

async function main() {
    // Create an LLMProgram instance
    const program = new LLMProgram('sentiment_analysis.yaml');
    
    // Run the program with input
    const result = await program.call({ 
        text: 'I love this new product! It is amazing.' 
    });
    
    console.log(result);
    
    // Close the program to clean up resources
    await program.close();
}

main();
```

Run the program:

```bash
# Set your OpenAI API key
export OPENAI_API_KEY='your-api-key'

# Run the TypeScript file
npx ts-node index.ts
```

## CLI Usage

You can also use the CLI to run programs:

```bash
# Set your OpenAI API key
export OPENAI_API_KEY='your-api-key'

# Run with inputs from a JSON file
llmprogram run sentiment_analysis.yaml --inputs sentiment_inputs.json

# Run with inputs from command line
llmprogram run sentiment_analysis.yaml --input-json '{"text": "I love this product!"}'
```