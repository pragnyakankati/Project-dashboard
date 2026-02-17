

import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    // ===== CLIENTS =====
    const clients = (await db
      .collection("Client")
      .distinct("name"))
      .filter(Boolean);

    // ===== PROJECTS =====
    const projects = (await db
      .collection("Project")
      .distinct("name"))
      .filter(Boolean);

    // ===== USERS =====
    // const users = (await db
    //   .collection("User")
    //   .distinct("name"))
    //   .filter(Boolean);
    const users = await db.collection("User")
    .find({}, { projection: { name: 1, email: 1, _id: 0 } }).toArray();


    // ===== TASK TYPES =====
    const taskTypes = (await db
      .collection("Task")
      .distinct("taskType"))
      .filter(Boolean);

    // ===== PRIORITIES =====
    const priorities = (await db
      .collection("Task")
      .distinct("priority"))
      .filter(Boolean);

    // ===== MONTHS FROM createdAt =====
    const tasks = await db
      .collection("Task")
      .find({}, { projection: { createdAt: 1 } })
      .toArray();

    const monthsSet = new Set();

    tasks.forEach(task => {
      if (task.createdAt) {
        const date = new Date(task.createdAt);
        if (!isNaN(date)) {
          const month = date.toISOString().slice(0, 7); // YYYY-MM
          monthsSet.add(month);
        }
      }
    });

    const months = Array.from(monthsSet).sort().reverse();

    return Response.json({
      months,
      clients,
      projects,
      users,
      taskTypes,
      priorities, // ✅ added
      statuses: ["Created", "Under editing", "Finished"]
    });

  } catch (error) {
    console.error("Filters API Error:", error);
    return Response.json({ error: "Failed to fetch filters" }, { status: 500 });
  }
}
