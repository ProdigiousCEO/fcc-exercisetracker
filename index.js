const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Schema } = mongoose;
const app = express();
//import 'dotenv/config';
const { MONGO_PASS } = process.env;
const MONGO_URI = `mongodb+srv://julienclarke_db_user:sonic1996@cluster0.uzooltc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
mongoose.connect(MONGO_URI);
require('dotenv').config();

const UserSchema = new Schema({
  username: String,
});
const User = mongoose.model('User', UserSchema);

const ExerciseSchema = new Schema({
  user_id: { type: String, required: true },
  description: String,
  duration: Number,
  date: Date,
  
});
const Exercise = mongoose.model('Exercise', ExerciseSchema);

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: true }));
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});


app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, '_id username').exec();
    res.json(users);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
})
app.post('/api/users', async (req, res) => {
  const newUser = new User({ 
    username: req.body.username});
  
    try{
      const user = await newUser.save();
      res.json(user)
    }catch(err){
      console.log(err)
    }
});

app.post('/api/users/:_id/exercises', async (req, res) => {
  const userId = req.params._id;
  const { description, duration, date } = req.body;
  
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const exerciseDate = date ? new Date(date) : new Date();
    const newExercise = new Exercise({
      user_id: userId,
      description,
      duration: parseInt(duration),
      date: exerciseDate,
    });

    const exercise = await newExercise.save();
    res.json({
      _id: user._id,
      username: user.username,
      date: new Date(exercise.date).toDateString(),
      duration: exercise.duration,
      description: exercise.description,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/users/:_id/logs', async (req, res) => {
  const {from, to, limit} = req.query;
  const userId = req.params._id;
  const user = await User.findById(userId);
  if(!user){
    return res.status(404).json({error: 'User not found'})
  }
  let dateObj = {};
  if(from){
    dateObj.$gte = new Date(from)
  }
  if (to){
    dateObj.$lte = new Date(to)
  }
  let filter = {user_id: userId};
  if(from || to){
    filter.date = dateObj
  }

  const exercises = await Exercise.find(filter).limit(+limit ?? 500)

  res.json({
    _id: user._id,
    username: user.username,
    count: exercises.length,
    log: exercises.map(e => ({
      description: e.description,
      duration: e.duration,
      date: e.date.toDateString()
    }))
  })
})




const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})

//Assist from Landon Schlangen