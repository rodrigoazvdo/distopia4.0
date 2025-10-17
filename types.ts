export interface Card {
  id: string;
  name: string;
  description: string;
  image: string; // Base64 encoded image
}

export enum View {
  Arena = 'ARENA',
  Configuration = 'CONFIGURATION',
  Collection = 'COLLECTION',
}
