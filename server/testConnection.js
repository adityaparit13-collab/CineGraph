const driver = require("./config/db");

async function testConnection() {
  try {
    await driver.verifyConnectivity();
    console.log("✅ CognoDB connection successful!");
  } catch (error) {
    console.error("❌ CognoDB connection failed:");
    console.error(error.message);
  } finally {
    await driver.close();
  }
}

testConnection();