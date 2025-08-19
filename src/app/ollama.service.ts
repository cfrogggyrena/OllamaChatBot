import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, pipe, map, filter } from 'rxjs';
// define constants
const MODEL = "llama3.2:1b"; // LLM name
const URL = "http://localhost:11434/api/"; // ollama API, check your port #
// define interface for single message
export interface Message {
  role: string; // user, assistant, or system
  time: string;
  content: string;
}
@Injectable({
  providedIn: 'root'
})
export class OllamaService {
  // properties
  // it is provided by provideHttpClient() helper function,
  // so import the module in app.config.ts
  http = inject(HttpClient);
  // "generate" API: generate a response for a given prompt
  // INPUT: model, prompt, options, stream ...
  // Ref: https://github.com/ollama/ollama/blob/main/docs/api.md
  generate(prompt: string = ""): Observable<any> {
    // construct request body
    let body = {
      model: MODEL,
      prompt: prompt
    };
    // get response from ollama token by token
    // NOTE: responseType must be "text" because response is non-standard
    // JSON format (ndJSON)
    return this.http.post(
      URL + "generate",
      body,
      // NOTE: must use these options to get the response correctly
      { responseType: "text", observe: "events", reportProgress: true }
    )
      // NOTE: Ollama will return multiple responses until completed.
      // The response with "type"=3 contains the actual text in
      // partialText property.
      // "partialText" contains a sequence of cumulative objects
      // seperating by "\n".
      .pipe(
        filter(e => e.type == 3),
        map((e: any) => {
          // convert partialText value (string) to JSON (array of objects)
          let partials = e.partialText.trim().split("\n");
          return partials.map((e: string) => JSON.parse(e));
        })
      );
  }
  // "chat" API: generate the next message in a chat
  // INPUT: model, messages{role,content,...}, tools, options, ...
  // OUTPUT: model, created_at, message{role,content}, done, eval_count, eval_duration
  // Ref: https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion
  chat(messages: Message[] = []): Observable<any> {
    // 1. Make a copy of messages param to Ollama-specific format
    const ollamaMessages = messages.map(msg => ({
      role: msg.role,
      content: 'You have the personlaity of a rude Overwatch player. The provided answers shouldnt be too long'
    }));

    // 2. Construct request body including {model, messages}
    const requestBody = {
      model: 'llama3.2:1b', // Replace with your specific model name
      messages: ollamaMessages
    };

    // 3. Send post request with body and options
    return this.http.post(URL + "chat", requestBody, { responseType: "text", observe: "events", reportProgress: true })
    .pipe(
      filter(e => e.type == 3),
      map((e: any) => {
        // convert partialText value (string) to JSON (array of objects)
        let partials = e.partialText.trim().split("\n");
        return partials.map((e: string) => JSON.parse(e));
      })
    );
  }
}//final closing