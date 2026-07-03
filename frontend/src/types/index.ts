export type Role = "tenant" | "owner" | "admin";
export type User = { _id: string; name: string; email: string; role: Role; avatarUrl?: string; isActive: boolean; createdAt?: string };
export type Listing = {
  _id: string; title: string; description: string; rent: number; deposit: number; roomType: string; furnishing: string;
  amenities: string[]; images: string[]; availableFrom: string; status: string; capacity: number;
  location: { address: string; area: string; city: string; state: string; postalCode?: string };
  owner: User; views: number;
};
export type Interest = { _id: string; status: string; message: string; listing: Listing; tenant: User; owner: User; createdAt: string };
export type Message = { _id: string; request: string; sender: User; receiver: string; content: string; readAt: string | null; createdAt: string };
export type Notification = { _id: string; title: string; body: string; link: string; isRead: boolean; createdAt: string };

export type TenantProfile = {
  _id: string;
  tenant: string | User;
  bio: string;
  budgetMin: number;
  budgetMax: number;
  preferredLocations: string[];
  moveInDate: string;
  preferredRoomTypes: string[];
  occupation: string;
  age: number | null;
  lifestyle: {
    smoking: "never" | "occasionally" | "regularly";
    drinking: "never" | "occasionally" | "regularly";
    diet: "vegetarian" | "non-vegetarian" | "vegan" | "any";
    sleepSchedule: "early" | "flexible" | "late";
    cleanliness: number;
    pets: boolean;
  };
};
