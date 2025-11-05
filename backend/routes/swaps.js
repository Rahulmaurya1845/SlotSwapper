const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');
const SwapRequest = require('../models/SwapRequest');
const mongoose = require('mongoose');

// GET all swappable slots from other users
router.get('/swappable-slots', auth, async (req,res)=>{
  try{
    const slots = await Event.find({ owner: { $ne: req.user.id }, status: 'SWAPPABLE' }).populate('owner','name email');
    res.json(slots);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST create swap request
router.post('/request', auth, async (req,res)=>{
  try{
    const { mySlotId, theirSlotId } = req.body;
    if(!mySlotId||!theirSlotId) return res.status(400).json({ error: 'Missing fields' });
    // load slots
    const [mySlot, theirSlot] = await Promise.all([
      Event.findById(mySlotId),
      Event.findById(theirSlotId)
    ]);
    if(!mySlot||!theirSlot) return res.status(404).json({ error: 'Slot not found' });
    if(mySlot.owner.toString() !== req.user.id) return res.status(403).json({ error: 'Not owner of mySlot' });
    if(mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') return res.status(400).json({ error: 'Both slots must be SWAPPABLE' });

    // create swap request and mark slots as SWAP_PENDING
    const session = await mongoose.startSession();
    session.startTransaction();
    try{
      const swap = new SwapRequest({
        requester: req.user.id,
        responder: theirSlot.owner,
        mySlot: mySlot._id,
        theirSlot: theirSlot._id,
        status: 'PENDING'
      });
      await swap.save({ session });
      mySlot.status = 'SWAP_PENDING';
      theirSlot.status = 'SWAP_PENDING';
      await mySlot.save({ session });
      await theirSlot.save({ session });
      await session.commitTransaction();
      session.endSession();
      res.json(swap);
    }catch(err){
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST respond to swap
router.post('/response/:requestId', auth, async (req,res)=>{
  try{
    const { accept } = req.body;
    const swap = await SwapRequest.findById(req.params.requestId).populate('mySlot theirSlot requester responder');
    if(!swap) return res.status(404).json({ error: 'Request not found' });
    if(swap.responder._id.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    if(swap.status !== 'PENDING') return res.status(400).json({ error: 'Already handled' });

    if(accept){
      // perform owner exchange atomically
      const session = await mongoose.startSession();
      session.startTransaction();
      try{
        const EventModel = Event;
        const mySlot = await EventModel.findById(swap.mySlot._id).session(session);
        const theirSlot = await EventModel.findById(swap.theirSlot._id).session(session);
        if(!mySlot || !theirSlot) throw new Error('Event missing');
        // swap owners
        const ownerA = mySlot.owner;
        const ownerB = theirSlot.owner;
        mySlot.owner = ownerB;
        theirSlot.owner = ownerA;
        mySlot.status = 'BUSY';
        theirSlot.status = 'BUSY';
        await mySlot.save({ session });
        await theirSlot.save({ session });

        swap.status = 'ACCEPTED';
        await swap.save({ session });

        await session.commitTransaction();
        session.endSession();
        return res.json({ ok: true, swap });
      }catch(err){
        await session.abortTransaction();
        session.endSession();
        throw err;
      }
    }else{
      // rejection: set slots back to SWAPPABLE
      const session = await mongoose.startSession();
      session.startTransaction();
      try{
        const EventModel = Event;
        const mySlot = await EventModel.findById(swap.mySlot._id).session(session);
        const theirSlot = await EventModel.findById(swap.theirSlot._id).session(session);
        if(mySlot) { mySlot.status = 'SWAPPABLE'; await mySlot.save({ session }); }
        if(theirSlot) { theirSlot.status = 'SWAPPABLE'; await theirSlot.save({ session }); }
        swap.status = 'REJECTED';
        await swap.save({ session });
        await session.commitTransaction();
        session.endSession();
        return res.json({ ok: true, swap });
      }catch(err){
        await session.abortTransaction();
        session.endSession();
        throw err;
      }
    }
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET incoming/outgoing requests for current user
router.get('/my-requests', auth, async (req,res)=>{
  try{
    const incoming = await SwapRequest.find({ responder: req.user.id }).populate('mySlot theirSlot requester responder').sort({ createdAt: -1 });
    const outgoing = await SwapRequest.find({ requester: req.user.id }).populate('mySlot theirSlot requester responder').sort({ createdAt: -1 });
    res.json({ incoming, outgoing });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
