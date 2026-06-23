import { MetadataRoute } from 'next';
import connectDB from "@/lib/db";
import Election from "@/models/Election";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  
  const routes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  // Attempt to fetch public elections to add to sitemap
  try {
    await connectDB();
    const activeElections = await Election.find({ status: "Active" }).select("_id updatedAt");
    
    const electionRoutes: MetadataRoute.Sitemap = activeElections.map((election) => ({
      url: `${baseUrl}/vote/${election._id}`,
      lastModified: election.updatedAt || new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    }));

    return [...routes, ...electionRoutes];
  } catch (error) {
    console.error("Failed to generate sitemap for elections:", error);
    return routes;
  }
}
