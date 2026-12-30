#pragma once
#include <cstddef>
// Expression order shared with the DeskBot role graph.
namespace deskbot_role {
constexpr std::size_t kCoreSemantics = 6, kSemantics = 29;
inline constexpr const char* kSemanticNames[kSemantics] = {
    "neutral", "happy", "sad", "embarrassed", "confused", "sleepy",
    "idle", "listening", "thinking", "surprised", "shocked", "question", "look_around",
    "winking", "beat_swing", "relaxed", "laughing", "funny", "loving", "confident",
    "delicious", "crying", "silly", "angry", "insert", "eat", "look_left", "look_right", "tried"};
}
