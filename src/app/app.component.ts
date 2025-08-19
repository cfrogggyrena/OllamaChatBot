import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OllamaService, Message } from './ollama.service';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MessageComponent } from './message/message.component';
import { CommonModule } from '@angular/common';
import { MyDialogComponent } from './my-dialog/my-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { ThemeToggleComponent } from './theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatInputModule, MatToolbarModule, FormsModule, MessageComponent, CommonModule, MatButtonModule, ThemeToggleComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {

  title = 'Assignment3-Camila';
  messages: Message[] = [];
  userInput: string = '';
  isDarkMode: boolean = false;

  constructor(private ollamaService: OllamaService) { }

  sendMessage() {
    const userMessage: Message = {
      role: 'user',
      content: this.userInput,
      time: this.getTimeString()
    };
    this.messages.push(userMessage);
    this.userInput = '';

    this.ollamaService.chat(this.messages).subscribe({
      next: (json: any) => {
        // append token by token
        let text = "";
        json.forEach((e: any) => {
          console.log(e); // debug
          // e.response contains a token

          text += e.message.content; // accumulate token by token
          // if e.done == true, the response is ended
          if (e.done) {
            
            const aiMessage: Message = {
              role: 'assistant',
              content: text,
              time: this.getTimeString()
            };
            this.messages.push(aiMessage);
            console.log("DONE");
          }
        });
        console.log(text); // debug
      },
      error: e => console.log(e)
    });
    // Failed attempt
    //   {
    //   json.forEach((response: any) => {
    //     console.log(response)
    //     const aiMessage: Message = {
    //       role: 'assistant',
    //       content: response.response,
    //       time: this.getTimeString()
    //     };
    //     this.messages.push(aiMessage);s
    //    });
    // }
  }

  getTimeString(): string {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 19);
  }
// Dialog stuff
  readonly dialog = inject(MatDialog);

  openDialog() {
    this.dialog.open(MyDialogComponent);
  }
  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
  }

}
