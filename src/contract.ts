/** shared so the form and the server agree on what fits */
const MAX_NAME_LENGTH = 32;

/** the plugin permission that gates uploads, checked by the server and the UI */
const UPLOAD_PERMISSION = "upload_sounds";
/** the plugin permission for managing everyone's sounds and the categories */
const MANAGE_PERMISSION = "manage_sounds";

type TCategory = {
  id: string;
  name: string;
};

type TSound = {
  id: string;
  name: string;
  /** absent for a sound in no category, which the soundboard lists last */
  categoryId?: string;
  uploaderId: number;
  durationMs: number;
  createdAt: number;
};

/** What an edit to a sound changes. `categoryId: null` takes it out of one. */
type TSoundChanges = {
  name?: string;
  categoryId?: string | null;
};

type TSoundboard = {
  sounds: TSound[];
  categories: TCategory[];
};

type TSharkord = {
  actions: {
    getSoundboard: {
      payload: void;
      response: TSoundboard;
    };
    playSound: {
      payload: { soundId: string };
      /** until the caller can play again */
      response: { cooldownMs: number };
    };
    getPlayCounts: {
      payload: void;
      /** by sound id; a sound never played is missing */
      response: Record<string, number>;
    };
    deleteSound: {
      payload: { soundId: string };
      response: void;
    };
    deleteAnySound: {
      payload: { soundId: string };
      response: void;
    };
    updateSound: {
      payload: { soundId: string; changes: TSoundChanges };
      response: void;
    };
    updateAnySound: {
      payload: { soundId: string; changes: TSoundChanges };
      response: void;
    };
    createCategory: {
      payload: { name: string };
      response: TCategory;
    };
    renameCategory: {
      payload: { categoryId: string; name: string };
      response: void;
    };
    deleteCategory: {
      payload: { categoryId: string };
      response: void;
    };
  };
  push:
    | {
        type: "play";
        soundId: string;
        userId: number;
        soundName: string;
        durationMs: number;
        /** mark the player's card and sidebar row while the sound plays */
        showBadge: boolean;
      }
    // the list can outgrow a push, so clients fetch it again instead
    | { type: "changed" };
  /** registered with `public: true`, raw as admins typed them */
  settings: {
    maxDurationSeconds: number;
    /** of the encoded file, so only known once a clip is trimmed and encoded */
    maxFileSizeKb: number;
    /** bring uploads to a common loudness before they are encoded */
    normalizeLoudness: boolean;
  };
  userData: {
    favorites?: string[];
    /** the sounds this user played last, newest first */
    recent?: string[];
    /** ids of the soundboard groups this user folded away */
    collapsed?: string[];
    /** 0 to 1, kept while muted so unmuting restores it */
    volume?: number;
    muted?: boolean;
  };
};

export { MANAGE_PERMISSION, MAX_NAME_LENGTH, UPLOAD_PERMISSION };
export type { TCategory, TSharkord, TSound, TSoundChanges, TSoundboard };
