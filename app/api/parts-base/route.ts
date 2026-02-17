import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected} from '../database';
import { PartsBase } from '../types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const partType = searchParams.get('type');
    const manufacturerId = searchParams.get('manufacturer_id');
    
    let query = `
      SELECT pb.*, m.name as manufacturer_name 
      FROM parts_base pb 
      LEFT JOIN manufacturers m ON pb.manufacturer_id = m.ID 
      WHERE pb.is_active = 1
    `;
    const params: any[] = [];
    
    if (partType) {
      query += ' AND pb.part_type = ?';
      params.push(partType);
    }
    
    if (manufacturerId) {
      query += ' AND pb.manufacturer_id = ?';
      params.push(manufacturerId);
    }
    
    query += ' ORDER BY pb.created_date DESC';
    
    const stmt = db().prepare(query);
    const parts = stmt.all(...params);
    
    return NextResponse.json(parts);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch parts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const partData: Omit<PartsBase, 'ID' | 'created_date'> = await request.json();
    
    const stmt = db().prepare(`
      INSERT INTO parts_base (
        part_type, manufacturer_id, order_number, sahkonumero, 
        price, description, created_date, is_active, type_id
      ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), ?, ?)
    `);
    
    const result = stmt.run(
      partData.part_type,
      partData.manufacturer_id,
      partData.order_number,
      partData.sahkonumero,
      partData.price,
      partData.description,
      partData.is_active,
      partData.type_id
    );
    
    return NextResponse.json({ ID: result.lastInsertRowid, ...partData }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create part' }, { status: 500 });
  }
}
