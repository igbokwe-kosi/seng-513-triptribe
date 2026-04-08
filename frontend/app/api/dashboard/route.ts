
// establish database connections

import { NextResponse } from 'next/server';

import { Pool } from 'pg';

import { getServerSession } from '?';

import { authOptions } from '?';


// postgreSQL connection

const pool = new Pool({

    user: process.env.DB_USER,
    host: process.env.DB_HOST,

    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,

    port: Number(process.env.DB_PORT) || 5432,

});

export async function GET(req: Request) {

    try {

        // get the logged in users info

        const session = await getServerSession(authOptions);

        if (!session?.user.id) {
            return NextResponse.json({ error: 'Not authenticated'}, {status : 401 });

        }

        // the logged in user
        const userId = session.user.id;

        const client = await pool.connect();

        // query the data for the user specific information

        const upcomingTripsRes = await client.query(
            'SELECT * FROM trips WHERE user_id = $1 ORDER BY start_date ASC',
            [userId]
        );



        // return json to frontend

        return NextResponse.json({
            upcomingTrips: upcomingTripsRes.rows
        });

    } catch (err) {
        return NextResponse.json(
            { error: 'Internal sever error.'},
            {status: 500}
        );
    }

}
