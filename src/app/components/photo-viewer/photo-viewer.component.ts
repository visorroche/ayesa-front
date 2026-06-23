import { Component, signal, ElementRef, AfterViewInit, OnDestroy, PLATFORM_ID, Inject, effect } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CloudFrontService } from '../../services/cloudfront.service';
import { SharedDataService } from '../../services/shared-data.service';

@Component({
  selector: 'app-photo-viewer',
  imports: [CommonModule],
  template: `
    <div class="photo-viewer">
      <div *ngIf="loading()" class="loading-container">
        <div class="spinner"></div>
        <span>Carregando imagens...</span>
      </div>
      <div class="image-gallery" #gallery [style.display]="loading() ? 'none' : 'grid'">
        <img *ngFor="let image of images(); let i = index" 
             [src]="image" 
             [alt]="getFileName(image)"
             class="gallery-image"
             (load)="onImageLoad(image)"
             (error)="onImageError(image, $event)">
      </div>
    </div>
  `,
  styles: [`
    .photo-viewer {
      width: 100%;
      height: 526px;
      border: 1px solid #00A443;
      border-radius: 4px;
      overflow: hidden;
      padding: 10px;
      box-sizing: border-box;
    }
    
    .image-gallery {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      height: 100%;
    }
    
    .gallery-image {
      width: 100%;
      height: 120px;
      object-fit: cover;
      cursor: pointer;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    
    .gallery-image:hover {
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
export class PhotoViewerComponent implements AfterViewInit, OnDestroy {
  images = signal<string[]>([]);
  loading = signal<boolean>(false);
  
  private viewer: any;
  
  constructor(
    private elementRef: ElementRef,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cloudFrontService: CloudFrontService,
    private sharedDataService: SharedDataService
  ) {
    this.loadImages();
    
    effect(() => {
      const proposta = this.sharedDataService.getSelectedProposta()();
      if (proposta) {
        this.loadImages();
      }
    });
    
    effect(() => {
      const currentImages = this.images();
      if (currentImages.length > 0 && this.viewer) {
        this.updateViewer();
      }
    });
    
    effect(() => {
      const columnsVisible = this.sharedDataService.getColumnsVisible()();
      if (columnsVisible && this.images().length > 0) {
        setTimeout(() => this.updateViewer(), 200);
      }
    });
  }
  
  private async loadImages() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    this.loading.set(true);
    
    // Clear previous images and destroy viewer
    this.images.set([]);
    if (this.viewer) {
      this.viewer.destroy();
      this.viewer = null;
    }
    
    // console.log('Loading images via backend proxy...');
    const proposta = this.sharedDataService.getSelectedProposta()();
    const imageUrls = await this.cloudFrontService.getImagesForProposal(proposta);
    // console.log('Loaded image URLs:', proposta, imageUrls);
    this.images.set(imageUrls);
    this.loading.set(false);
  }
  
  private updateViewer() {
    if (this.viewer) {
      this.viewer.destroy();
    }
    
    setTimeout(() => {
      const gallery = this.elementRef.nativeElement.querySelector('.image-gallery');
      if (gallery && gallery.children.length > 0) {
        this.initializeViewer(gallery);
      }
    }, 100);
  }
  
  async ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const gallery = this.elementRef.nativeElement.querySelector('.image-gallery');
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
          // console.log('Image viewed');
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
  
  onImageLoad(imageUrl: string) {
    // console.log('Image loaded successfully:', imageUrl);
  }
  
  onImageError(imageUrl: string, event: any) {
    console.error('Failed to load image:', imageUrl, event);
    
    // Si hay error de acceso, intentar recargar las imágenes
    if (event.target && event.target.src) {
      console.log('Attempting to reload images due to access error...');
      setTimeout(() => {
        this.loadImages();
      }, 1000);
    }
  }
  
  getFileName(imageUrl: string): string {
    try {
      const url = new URL(imageUrl);
      const pathname = url.pathname;
      const fileName = pathname.split('/').pop() || 'Imagen';
      return fileName;
    } catch {
      return 'Imagen';
    }
  }
}