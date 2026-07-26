const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://dteemfysobtosmgamjlw.supabase.co', 'sb_publishable_Oxsag-XpYOiQi7BNrWyUVQ_CeGDPkcY');

async function test() {
  console.log("Testing Lot Creation...");
  const { data: insertData, error: insertError } = await supabase.from('lots').insert([{
    lot_name: 'Test Lot ' + Date.now(),
    total_investment: 1000,
    purchased_kg: 10,
    selling_price: 1500,
    status: 'Running'
  }]).select().single();
  
  if (insertError) {
    console.error("Lot Creation Failed:", insertError.message);
  } else {
    console.log("Lot Creation Succeeded:", insertData);
    
    console.log("Testing Lot Deletion...");
    const { data: deleteData, error: deleteError } = await supabase.from('lots').delete().eq('id', insertData.id).select().single();
    if (deleteError) {
      console.error("Lot Deletion Failed:", deleteError.message);
    } else {
      console.log("Lot Deletion Succeeded:", deleteData);
    }
  }
}
test();
