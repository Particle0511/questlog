const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const prisma = new PrismaClient();


const readCSV = async (fileName) => {
  const results = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(path.join(__dirname, fileName))
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
};

async function main() {
  console.log(' Booting QuestLog Database Engine...');

  // 1. Create your Master Profile
  const user = await prisma.user.upsert({
    where: { email: 'sandesh07@gmail.com' },
    update: {},
    create: {
      email: 'sandesh07@gmail.com',
      username: 'sandesh07',
      bio: 'Just a gamer who loves stories, characters and unforgettable moments.',
      theme: 'dark',
      accentColor: 'purple',
      gamingSince: 2016,
    },
  });
  console.log(` User Identity Created: ${user.username}`);

  
  const gamesData = await readCSV('sheet1.csv');
  console.log(`Syncing ${gamesData.length} games to the registry...`);
  
  for (const row of gamesData) {
    if (!row.Title) continue; 
    await prisma.game.upsert({
      where: { title: row.Title },
      update: {},
      create: {
        title: row.Title,
        releaseYear: parseInt(row.Release_Year) || 2024,
        developer: row.Developer || 'Unknown',
        genres: row.Genres || 'Uncategorized',
        coverImageUrl: row.Cover_Image_URL || 'https://placehold.co/600x900/1a1a2e/ffffff?text=Missing+Cover',
      },
    });
  }


  const memoriesData = await readCSV('sheet2.csv');
  console.log(` Writing ${memoriesData.length} timeline memories...`);

  for (const row of memoriesData) {
    if (!row.Game_Title) continue;

    const game = await prisma.game.findUnique({
      where: { title: row.Game_Title },
    });

    if (game) {
    
      await prisma.memory.create({
        data: {
          userId: user.id,
          gameId: game.id,
          experienceType: row.Activity_Type.toUpperCase(),
          emotion: row.Feeling,
          memoryText: row.Memory_Text,
          loggedDate: new Date(row.Logged_Date),
        },
      });

     
      await prisma.library.upsert({
        where: {
          userId_gameId: { userId: user.id, gameId: game.id }
        },
        update: {
          status: row.Status.toUpperCase()
        },
        create: {
          userId: user.id,
          gameId: game.id,
          status: row.Status.toUpperCase(),
        }
      });
    }
  }
  
  console.log(' ALL SYSTEMS GO. Database successfully seeded.');
}

main()
  .catch((e) => {
    console.error(' SEED FAILURE:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });