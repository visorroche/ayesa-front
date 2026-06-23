import { Component, signal, effect, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocumentViewerDn2Component } from '../document-viewer-dn2/document-viewer-dn2.component';
import { SharedDataService } from '../../services/shared-data.service';
import { API_ENDPOINTS } from '../../config/api-endpoints';

@Component({
  selector: 'app-tabbed-viewer-dn2',
  imports: [CommonModule, DocumentViewerDn2Component],
  template: `
    <div class="tabbed-viewer">
      <div class="tab-header">
        <button 
          class="tab-button" 
          [class.active]="activeTab() === 'documentos'"
          (click)="setActiveTab('documentos')">
          Documentos
        </button>
        <button 
          class="tab-button" 
          [class.active]="activeTab() === 'audios'"
          (click)="setActiveTab('audios')">
          Áudios
        </button>
      </div>
      
      <div class="tab-content">
        <div *ngIf="activeTab() === 'documentos'" class="tab-panel">
          <app-document-viewer-dn2></app-document-viewer-dn2>
        </div>
        
        <div *ngIf="activeTab() === 'audios'" class="tab-panel">
          <div class="audio-content">
            <div class="sub-tab-header" *ngIf="transcriptions().length > 1">
              <button *ngFor="let trans of transcriptions(); let i = index"
                      class="sub-tab-button"
                      [class.active]="activeTranscription() === i"
                      (click)="setActiveTranscription(i)">
                {{ 'Conversação ' + (i + 1) }}
              </button>
            </div>
            <div class="transcription-content">
              <h4>{{ transcriptions()[activeTranscription()]?.speaker || 'Transcrição do Áudio' }}</h4>
              <div class="audio-player">
                <audio controls #audioPlayer>
                  <source [src]="getAudioUrl(activeTranscription())" type="audio/mpeg">
                  <source [src]="getAudioUrl(activeTranscription())" type="audio/wav">
                  Seu navegador não suporta o elemento de áudio.
                </audio>
              </div>
              <div class="transcription-text">
                {{ transcriptions()[activeTranscription()]?.text || 'Nenhuma transcrição disponível' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tabbed-viewer {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .tab-header {
      display: flex;
      border-bottom: 1px solid #00A443;
      background: white;
    }
    
    .tab-button {
      flex: 1;
      padding: 10px 15px;
      border: none;
      background: #f5f5f5;
      color: #666;
      cursor: pointer;
      font-size: 14px;
      font-weight: bold;
      border-bottom: 3px solid transparent;
      transition: all 0.3s ease;
    }
    
    .tab-button:hover {
      background: #e9e9e9;
      color: #333;
    }
    
    .tab-button.active {
      background: white;
      color: #00A443;
      border-bottom-color: #00A443;
    }
    
    .tab-content {
      flex: 1;
      overflow: hidden;
    }
    
    .tab-panel {
      width: 100%;
      height: 100%;
    }
    
    .transcription-content {
      padding: 15px;
      height: 100%;
      background: #f9f9f9;
      border: 1px solid #ddd;
      overflow-y: auto;
    }
    
    .transcription-content h4 {
      margin: 0 0 15px 0;
      color: #00A443;
      font-size: 16px;
    }
    
    .transcription-text {
      background: white;
      padding: 15px;
      border-radius: 4px;
      border: 1px solid #ddd;
      line-height: 1.6;
      font-size: 14px;
      color: #333;
      white-space: pre-wrap;
      word-wrap: break-word;
      height: 265px;
      overflow-y: auto;
    }
    
    .audio-content {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .sub-tab-header {
      display: flex;
      background: #f0f0f0;
      border-bottom: 1px solid #ddd;
      padding: 5px;
      gap: 5px;
      flex-wrap: wrap;
    }
    
    .sub-tab-button {
      padding: 8px 12px;
      border: none;
      background: #e0e0e0;
      color: #666;
      cursor: pointer;
      font-size: 12px;
      border-radius: 3px;
      transition: all 0.3s ease;
    }
    
    .sub-tab-button:hover {
      background: #d0d0d0;
      color: #333;
    }
    
    .sub-tab-button.active {
      background: #00A443;
      color: white;
    }
    
    .transcription-content {
      flex: 1;
      padding: 15px;
      background: #f9f9f9;
      border: 1px solid #ddd;
      overflow-y: auto;
    }
    
    .audio-player {
      margin: 15px 0;
      padding: 10px;
      background: white;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    
    .audio-player audio {
      width: 100%;
      height: 40px;
    }
  `]
})
export class TabbedViewerDn2Component implements AfterViewInit {
  activeTab = signal<'documentos' | 'audios'>('documentos');
  transcriptions = signal<{speaker: string, text: string}[]>([]);
  activeTranscription = signal<number>(0);
  
  @ViewChild('audioPlayer') audioPlayer!: ElementRef<HTMLAudioElement>;
  
  constructor(private sharedDataService: SharedDataService) {
    effect(() => {
      const reportData = this.sharedDataService.getReportData()();
      const transcriptionText = reportData?.idp2_audios?.transcripcion_txt || '';
      this.parseTranscriptions(transcriptionText);
      this.reloadAudio();
    });
  }
  
  setActiveTab(tab: 'documentos' | 'audios') {
    this.activeTab.set(tab);
  }
  
  setActiveTranscription(index: number) {
    this.activeTranscription.set(index);
    this.reloadAudio();
  }
  
  ngAfterViewInit() {
    // Inicializar el audio después de que la vista esté lista
  }
  
  private reloadAudio() {
    setTimeout(() => {
      if (this.audioPlayer?.nativeElement) {
        const audio = this.audioPlayer.nativeElement;
        audio.pause();
        audio.currentTime = 0;
        audio.load();
      }
    }, 0);
  }
  
  getAudioUrl(index: number): string {
    const reportData = this.sharedDataService.getReportData()();
    const files = reportData?.idp2_informes?.files || [];
    const audioFiles = Array.isArray(files) ? files : files.split(', ');
    const filteredAudioFiles = audioFiles.filter((file: string) => file.toLowerCase().includes('.mp3') || file.toLowerCase().includes('.wav'));
    const audioFile = filteredAudioFiles[index];
    return audioFile ? API_ENDPOINTS.cloudfrontCartaoDeTodos(audioFile) : '';
  }
  
  getAudioFileName(index: number): string {
    const reportData = this.sharedDataService.getReportData()();
    const files = reportData?.idp2_informes?.files || [];
    const audioFiles = Array.isArray(files) ? files : files.split(', ');
    const filteredAudioFiles = audioFiles.filter((file: string) => file.toLowerCase().includes('.mp3') || file.toLowerCase().includes('.wav'));
    const audioFile = filteredAudioFiles[index];
    return audioFile ? audioFile.split('/').pop() || audioFile : '';
  }
  
  private parseTranscriptions(text: string) {
    if (!text || text === 'Transcripción de audio no disponible en este momento.') {
      this.transcriptions.set([{speaker: 'Sin transcripción', text: 'Transcripción de audio no disponible en este momento.'}]);
      return;
    }
    
    const conversationStarts = text.split(/(?=\[spk_0\s*-\s*00:00:00\]:)/);
    const transcriptions: {speaker: string, text: string}[] = [];
    
    conversationStarts.forEach((conversation, index) => {
      const trimmedConversation = conversation.trim();
      if (trimmedConversation) {
        const audioFileName = this.getAudioFileName(index);
        const speakerName = audioFileName ? audioFileName : `Conversación ${index + 1}`;
        transcriptions.push({
          speaker: speakerName,
          text: trimmedConversation
        });
      }
    });
    
    this.transcriptions.set(transcriptions.length > 0 ? transcriptions : [{speaker: 'Transcripción', text}]);
    this.activeTranscription.set(0);
  }
}