import mongoose from "mongoose";

async function run() {
  await mongoose.connect("mongodb://localhost:27017/pollingstation");
  
  const voters = await mongoose.connection.collection("voters").find({}).toArray();
  console.log("Total voters:", voters.length);
  for (const v of voters) {
    if (v.votedElections && v.votedElections.length > 0) {
      console.log(`Voter ${v.email} voted in:`, v.votedElections);
    }
  }

  const elections = await mongoose.connection.collection("elections").find({}).toArray();
  console.log("\nElections:");
  for (const e of elections) {
    console.log(`Election ${e._id}: ${e.title}`);
  }

  mongoose.disconnect();
}
run();
