import { Component, signal, ElementRef, AfterViewInit, OnDestroy, PLATFORM_ID, Inject, effect } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CloudFrontService } from '../../services/cloudfront.service';
import { SharedDataService } from '../../services/shared-data.service';

@Component({
  selector: 'app-document-viewer-dn2',
  imports: [CommonModule],
  template: `
    <div class="document-viewer">
      <div *ngIf="loading()" class="loading-container">
        <div class="spinner"></div>
        <span>Carregando documentos...</span>
      </div>
      <div class="document-gallery" #gallery [style.display]="loading() ? 'none' : 'grid'">
        <img *ngFor="let document of documents(); let i = index" 
             [src]="document.url" 
             [alt]="document.name"
             class="gallery-document"
             (load)="onDocumentLoad(document.url)"
             (error)="onDocumentError(document.url, $event)">
      </div>
    </div>
  `,
  styles: [`
    .document-viewer {
      width: 100%;
      height: 526px;
      border: 1px solid #00A443;
      border-radius: 4px;
      overflow: hidden;
      padding: 10px;
      box-sizing: border-box;
    }
    
    .document-gallery {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      height: 100%;
    }
    
    .gallery-document {
      width: 100%;
      height: 120px;
      object-fit: cover;
      cursor: pointer;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    
    .gallery-document:hover {
      border-color: #00A443;
    }
    
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #00A443;
    }
    
    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #00A443;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 10px;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class DocumentViewerDn2Component implements AfterViewInit, OnDestroy {
  documents = signal<{url: string, name: string}[]>([]);
  loading = signal<boolean>(false);
  
  private viewer: any;
  
  constructor(
    private elementRef: ElementRef,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cloudFrontService: CloudFrontService,
    private sharedDataService: SharedDataService
  ) {
    this.loadDocuments();
    
    effect(() => {
      const proposta = this.sharedDataService.getSelectedProposta()();
      if (proposta) {
        this.loading.set(true);
        this.documents.set([]);
        if (this.viewer) {
          this.viewer.destroy();
          this.viewer = null;
        }
      }
    });
    
    effect(() => {
      const reportData = this.sharedDataService.getReportData()();
      if (reportData) {
        this.loadDocuments();
      }
    });
    
    effect(() => {
      const currentDocuments = this.documents();
      if (currentDocuments.length > 0 && this.viewer) {
        this.updateViewer();
      }
    });
    

    
    effect(() => {
      const columnsVisible = this.sharedDataService.getColumnsVisible()();
      if (columnsVisible && this.documents().length > 0) {
        setTimeout(() => this.updateViewer(), 200);
      }
    });
  }
  
  private async loadDocuments() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    this.loading.set(true);
    
    // Clear previous documents and destroy viewer
    this.documents.set([]);
    if (this.viewer) {
      this.viewer.destroy();
      this.viewer = null;
    }
    
    const reportData = this.sharedDataService.getReportData()();
    const files = reportData?.idp2_informes?.files || [];
    const documentUrls = await this.cloudFrontService.getDocumentsForDn2(files);
    this.documents.set(documentUrls);
    this.loading.set(false);
  }
  
  private updateViewer() {
    if (this.viewer) {
      this.viewer.destroy();
    }
    
    setTimeout(() => {
      const gallery = this.elementRef.nativeElement.querySelector('.document-gallery');
      if (gallery && gallery.children.length > 0) {
        this.initializeViewer(gallery);
      }
    }, 100);
  }
  
  async ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const gallery = this.elementRef.nativeElement.querySelector('.document-gallery');
        if (gallery && gallery.children.length > 0) {
          this.initializeViewer(gallery);
        }
      }, 1000);
    }
  }
  
  private async initializeViewer(gallery: Element) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    try {
      const { default: Viewer } = await import('viewerjs');
      this.viewer = new (Viewer as any)(gallery, {
        inline: true,
        viewed() {
          // console.log('Document viewed');
        },
        toolbar: {
          zoomIn: 1,
          zoomOut: 1,
          oneToOne: 1,
          reset: 1,
          prev: 1,
          play: {
            show: 1,
            size: 'large',
          },
          next: 1,
          rotateLeft: 1,
          rotateRight: 1,
          flipHorizontal: 1,
          flipVertical: 1,
        },
        navbar: 1,
        title: 1,
      });
    } catch (error) {
      console.error('Error initializing viewer:', error);
    }
  }
  
  ngOnDestroy() {
    if (this.viewer) {
      this.viewer.destroy();
    }
  }
  
  onDocumentLoad(documentUrl: string) {
    // console.log('Document loaded successfully:', documentUrl);
  }
  
  onDocumentError(documentUrl: string, event: any) {
    console.error('Failed to load document:', documentUrl, event);
    
    if (event.target && event.target.src) {
      console.log('Attempting to reload documents due to access error...');
      setTimeout(() => {
        this.loadDocuments();
      }, 1000);
    }
  }
  

}