# Set up the Welcome Board

You need Node.js 24 or later and npm. From the project root, run these
commands in order:

```sh
npm install
npm run db:setup
npm test
```

The seed command creates local sample data in `data/welcome.json`. The test
suite should finish with two passing tests.
