import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected } from '../database';

export async function GET(request: NextRequest) {
  console.log('[parts-base] db connected?', isDbConnected());
  
  try {
    const { searchParams } = new URL(request.url);
    const partType = searchParams.get('partType');
    const manufacturerId = searchParams.get('manufacturerId');

    // Start with basic query
    let query = `SELECT * FROM parts_base WHERE 1=1`;
    const params = [];
    
    if (partType) {
      query += ' AND part_type = ?';
      params.push(partType);
    }
    
    if (manufacturerId) {
      query += ' AND manufacturer_id = ?';
      params.push(manufacturerId);
    }
    
    query += ' ORDER BY ID';
    
    console.log('[parts-base] Query:', query, 'Params:', params);
    
    const stmt = db().prepare(query);
    const parts = stmt.all(...params);
    
    console.log('[parts-base] Found parts:', parts.length);
    
    return NextResponse.json(parts);
  } catch (error) {
    console.error('[parts-base] Error fetching parts:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch parts', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { partType, partTypeId, manufacturerId, partNumber, description } = await request.json();
    
    console.log('[parts-base] Creating part:', { partType, partTypeId, manufacturerId });
    
    // Check for existing combination
    const checkStmt = db().prepare(`
      SELECT ID FROM parts_base 
      WHERE part_type = ? AND part_type_id = ? AND manufacturer_id = ?
    `);
    const existing = checkStmt.get(partType, partTypeId, manufacturerId);
    
    if (existing) {
      return NextResponse.json({ 
        error: 'This manufacturer already has a part with these specifications',
        existingPartId: existing.ID
      }, { status: 409 });
    }
    
    const stmt = db().prepare(`
      INSERT INTO parts_base (part_type, part_type_id, manufacturer_id, part_number, description) 
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(partType, partTypeId, manufacturerId, partNumber || null, description || null);
    
    return NextResponse.json({ 
      ID: result.lastInsertRowid,
      partType,
      partTypeId, 
      manufacturerId,
      partNumber,
      description
    }, { status: 201 });
  } catch (error) {
    console.error('[parts-base] Error creating part:', error);
    return NextResponse.json({ 
      error: 'Failed to create part',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}