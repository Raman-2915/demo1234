/* ==========================================================
   EDIT THIS FILE to change what the website shows.
   - FILES.output.text  -> paste your REAL terminal output here
   ========================================================== */

const FILES = {

  aim: {
    name: "Aim.md", icon: "M", color: "#519aba", type: "doc",
    html: `
<h1>Aim</h1>
<p>To implement a <strong>Deep Q-Network (DQN)</strong> using <strong>PyTorch</strong> for solving the <strong>CartPole</strong> environment through reinforcement learning.</p>
<blockquote>Environment: <code>CartPole-v1</code> (Gymnasium) &nbsp;|&nbsp; Framework: PyTorch &nbsp;|&nbsp; Episodes: 300</blockquote>
`
  },

  theory: {
    name: "Theory.md", icon: "M", color: "#519aba", type: "doc",
    html: `
<h1>Theory</h1>
<p><strong>Deep Q-Network (DQN)</strong> is a reinforcement learning algorithm that combines <strong>Q-Learning</strong> with a <strong>Deep Neural Network</strong>.</p>
<p>In reinforcement learning, an agent interacts with an environment and learns by receiving rewards or penalties for its actions.</p>
<p>DQN uses a neural network to estimate the Q-value of each possible action for a given state.</p>

<h2>Main components</h2>
<table>
<tr><th>Component</th><th>Description</th></tr>
<tr><td>1. Agent</td><td>The learner that makes decisions.</td></tr>
<tr><td>2. Environment</td><td>The CartPole game in which the agent operates.</td></tr>
<tr><td>3. State</td><td>Current information about the cart and pole.</td></tr>
<tr><td>4. Action</td><td>Moving the cart left or right.</td></tr>
<tr><td>5. Reward</td><td>Feedback received after taking an action.</td></tr>
<tr><td>6. Q-Network</td><td>Neural network that predicts the value of each action.</td></tr>
<tr><td>7. Replay Buffer</td><td>Stores previous experiences for training.</td></tr>
<tr><td>8. Target Network</td><td>A separate network used to calculate stable target Q-values.</td></tr>
</table>
`
  },

  code: {
    name: "dqn_cartpole.py", icon: "PY", color: "#4b8bbe", type: "code",
    text: String.raw`import gymnasium as gym
import random
import collections
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim

# Set random seeds
random.seed(42)
np.random.seed(42)
torch.manual_seed(42)

# Create CartPole environment
env = gym.make("CartPole-v1")

# Select device
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Hyperparameters
GAMMA = 0.99
LR = 0.001
BATCH_SIZE = 64
MEMORY_SIZE = 10000
EPSILON = 1.0
EPSILON_MIN = 0.01
EPSILON_DECAY = 0.995
TARGET_UPDATE = 10
EPISODES = 300

# Replay Buffer
ReplayBuffer = collections.deque(maxlen=MEMORY_SIZE)

# Define Q-Network
class QNet(nn.Module):

    def __init__(self, obs_dim, n_actions):
        super().__init__()

        self.net = nn.Sequential(
            nn.Linear(obs_dim, 128),
            nn.ReLU(),
            nn.Linear(128, n_actions)
        )

    def forward(self, x):
        return self.net(x)


# Get state and action dimensions
obs_dim = env.observation_space.shape[0]
n_actions = env.action_space.n

# Create networks
policy_net = QNet(obs_dim, n_actions).to(device)
target_net = QNet(obs_dim, n_actions).to(device)

target_net.load_state_dict(policy_net.state_dict())
target_net.eval()

# Optimizer and loss function
optimizer = optim.Adam(policy_net.parameters(), lr=LR)
loss_fn = nn.MSELoss()

# Training function
def train():

    if len(ReplayBuffer) < BATCH_SIZE:
        return

    batch = random.sample(ReplayBuffer, BATCH_SIZE)

    states, actions, rewards, next_states, dones = zip(*batch)

    states = torch.tensor(np.array(states), dtype=torch.float32).to(device)
    actions = torch.tensor(actions, dtype=torch.int64).unsqueeze(1).to(device)
    rewards = torch.tensor(rewards, dtype=torch.float32).to(device)
    next_states = torch.tensor(np.array(next_states), dtype=torch.float32).to(device)
    dones = torch.tensor(dones, dtype=torch.float32).to(device)

    # Calculate current Q values
    current_q = policy_net(states).gather(1, actions).squeeze(1)

    # Calculate target Q values
    with torch.no_grad():
        max_next_q = target_net(next_states).max(1)[0]
        target_q = rewards + GAMMA * max_next_q * (1 - dones)

    # Calculate loss
    loss = loss_fn(current_q, target_q)

    # Update network
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()


# Main training loop
for episode in range(1, EPISODES + 1):

    state, info = env.reset()
    total_reward = 0

    for step in range(500):

        # Epsilon-greedy action selection
        if random.random() < EPSILON:
            action = env.action_space.sample()
        else:
            with torch.no_grad():
                state_tensor = torch.tensor(
                    state, dtype=torch.float32
                ).unsqueeze(0).to(device)

                action = policy_net(state_tensor).argmax().item()

        # Perform action
        next_state, reward, terminated, truncated, info = env.step(action)

        done = terminated or truncated

        # Store experience
        ReplayBuffer.append(
            (state, action, reward, next_state, done)
        )

        # Train network
        train()

        state = next_state
        total_reward += reward

        if done:
            break

    # Reduce exploration
    EPSILON = max(EPSILON_MIN, EPSILON * EPSILON_DECAY)

    # Update target network
    if episode % TARGET_UPDATE == 0:
        target_net.load_state_dict(policy_net.state_dict())

    # Print results
    if episode % 10 == 0:
        print(
            "Episode:", episode,
            "| Reward:", int(total_reward),
            "| Epsilon:", round(EPSILON, 3)
        )

env.close()

print("\nDQN Training Completed!")
`
  },

  output: {
    name: "Output.txt", icon: "TXT", color: "#cccccc", type: "term",
    /* >>> REPLACE everything between the backticks with your real output <<< */
    text: String.raw`PASTE YOUR REAL OUTPUT HERE
(open content.js, find FILES.output.text, and paste what your terminal printed)

It will look like this, with your own numbers:
Episode: 10 | Reward: ... | Epsilon: ...
Episode: 20 | Reward: ... | Epsilon: ...
...
Episode: 300 | Reward: ... | Epsilon: ...

DQN Training Completed!`
  }
};

const ORDER = ["aim", "theory", "code", "output"];
