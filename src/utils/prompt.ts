import readline from 'readline';

/**
 * Utilitário para ler input do terminal (com suporte a esconder/mascarar senha)
 */
export function prompt(question: string, hideInput = false): Promise<string> {
  return new Promise((resolve) => {
    if (hideInput) {
      process.stdout.write(question);

      const stdin = process.stdin;
      stdin.resume();
      stdin.setRawMode(true);
      stdin.setEncoding('utf8');

      let password = '';
      
      const onData = (char: string) => {
        const charStr = char.toString();
        
        switch (charStr) {
          case '\n':
          case '\r':
          case '\u0004': // End of transmission
            stdin.setRawMode(false);
            stdin.pause();
            process.stdout.write('\n');
            stdin.removeListener('data', onData);
            resolve(password);
            break;
          case '\u0003': // Ctrl+C
            stdin.setRawMode(false);
            stdin.pause();
            process.stdout.write('\n');
            stdin.removeListener('data', onData);
            process.exit(130);
            break;
          case '\u007f': // Backspace (Unix)
          case '\b': // Backspace (Windows)
            if (password.length > 0) {
              password = password.slice(0, -1);
              // Apaga a estrela visual no terminal
              process.stdout.write('\b \b');
            }
            break;
          default:
            // Ignora outros caracteres de controle comuns
            if (charStr.charCodeAt(0) >= 32) {
              password += charStr;
              process.stdout.write('*');
            }
            break;
        }
      };

      stdin.on('data', onData);
    } else {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });

      rl.question(question, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
    }
  });
}
