const db = require("./db");

async function test() {

    try {

        const [rows] =
            await db.execute(
                "SELECT * FROM users"
            );

        console.log(rows);

    } catch(err) {

        console.error(err);
    }
}

test();
