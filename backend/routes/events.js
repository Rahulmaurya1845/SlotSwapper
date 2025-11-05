const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');

// Create event
router.post('/', auth, async (req,res)=>{
  try{
    const { title, startTime, endTime } = req.body;
    if(!title||!startTime||!endTime) return res.status(400).json({ error: 'Missing fields' });
    const ev = new Event({ title, startTime, endTime, owner: req.user.id });
    await ev.save();
    res.json(ev);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get my events
router.get('/me', auth, async (req,res)=>{
  try{
    const events = await Event.find({ owner: req.user.id }).sort({ startTime: 1 });
    res.json(events);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update event (title, times or status)
router.put('/:id', auth, async (req,res)=>{
  try{
    const ev = await Event.findById(req.params.id);
    if(!ev) return res.status(404).json({ error: 'Not found' });
    if(ev.owner.toString() !== req.user.id) return res.status(403).json({ error: 'Not owner' });
    const { title, startTime, endTime, status } = req.body;
    if(title) ev.title = title;
    if(startTime) ev.startTime = startTime;
    if(endTime) ev.endTime = endTime;
    if(status) ev.status = status;
    await ev.save();
    res.json(ev);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete event
router.delete('/:id', auth, async (req,res)=>{
  try{
    const ev = await Event.findById(req.params.id);
    if(!ev) return res.status(404).json({ error: 'Not found' });
    if(ev.owner.toString() !== req.user.id) return res.status(403).json({ error: 'Not owner' });
    await ev.remove();
    res.json({ ok: true });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
