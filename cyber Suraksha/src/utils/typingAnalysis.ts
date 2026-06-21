export interface KeystrokeEvent {
  key: string;
  timestamp: number;
  type: 'keydown' | 'keyup';
}

export interface TypingMetrics {
  sentence: string;
  keystroke_times: number[];
  typing_speed: number;
  duration: number;
  start_time: number;
  end_time: number;
}

export class TypingAnalyzer {
  private keystrokes: KeystrokeEvent[] = [];
  private startTime: number = 0;
  private sentence: string = '';

  constructor(sentence: string) {
    this.sentence = sentence;
    this.startTime = Date.now();
  }

  recordKeystroke(key: string, type: 'keydown' | 'keyup') {
    this.keystrokes.push({
      key,
      timestamp: Date.now(),
      type,
    });
  }

  getMetrics(typedText: string): TypingMetrics {
    const endTime = Date.now();
    const duration = endTime - this.startTime;
    
    // Calculate typing speed (WPM)
    const wordsTyped = typedText.trim().split(/\s+/).length;
    const minutes = duration / 60000;
    const typingSpeed = minutes > 0 ? wordsTyped / minutes : 0;

    // Extract keystroke timings
    const keystrokeTimes = this.keystrokes
      .filter(k => k.type === 'keydown')
      .map(k => k.timestamp - this.startTime);

    return {
      sentence: this.sentence,
      keystroke_times: keystrokeTimes,
      typing_speed: typingSpeed,
      duration,
      start_time: this.startTime,
      end_time: endTime,
    };
  }

  reset() {
    this.keystrokes = [];
    this.startTime = Date.now();
  }
}